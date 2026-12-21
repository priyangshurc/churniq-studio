import os
os.environ.setdefault('OMP_NUM_THREADS','2')
from io import BytesIO
from fastapi import FastAPI, Request, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.concurrency import run_in_threadpool
import pandas as pd
from model import train, score, explain, validate, ROOT, LIMITS, FIELDS

app = FastAPI(title="ChurnIQ Studio")
model, profiles, truth, scores = train()


@app.get('/api/study')
def study():
    return dict(fields=FIELDS, limits=LIMITS, profiles=profiles.values.tolist(),
                truth=truth.tolist(), scores={k:v.tolist() for k,v in scores.items()})


@app.post('/api/profile')
def predict(values: list[int]):
    if len(values)!=len(FIELDS):
        raise HTTPException(422,"Expected nine values.")
    try:
        row = validate(pd.DataFrame([values],columns=FIELDS))
        terms, bias = explain(model,row)
        return dict(risk=float(model.predict_proba(row)[0,1]), terms=terms.tolist(),bias=bias)
    except ValueError as err:
        raise HTTPException(422,str(err))


def parse(buf):
    try:
        frame = pd.read_csv(BytesIO(buf),dtype=str)
        if not isinstance(frame.index,pd.RangeIndex):
            raise ValueError("Check for extra columns.")
        result = score(model,frame,.5)
        return dict(profiles=result[FIELDS].values.tolist(), scores=result.Risk.tolist())
    except (ValueError,UnicodeError) as err:
        raise HTTPException(422,"Check the UTF-8 CSV format and template." if isinstance(err,(UnicodeError,pd.errors.ParserError)) else str(err))


@app.post('/api/batch')
async def batch(request: Request):
    buf = bytearray()
    async for chunk in request.stream():
        if len(buf)+len(chunk)>2000000:
            raise HTTPException(413,"Maximum file size is 2 MB.")
        buf.extend(chunk)
    return await run_in_threadpool(parse,bytes(buf))


app.mount('/', StaticFiles(directory=ROOT/'public',html=True), name='studio')

if __name__ == '__main__':
    import uvicorn, webbrowser, threading
    port=int(os.getenv('PORT','8502'))
    if not os.getenv('PORT'):
        threading.Timer(2,lambda:webbrowser.open(f'http://127.0.0.1:{port}')).start()
    uvicorn.run(app,host='0.0.0.0' if os.getenv('PORT') else '127.0.0.1',port=port)
