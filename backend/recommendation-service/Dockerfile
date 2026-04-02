FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml ./

RUN pip install --no-cache-dir fastapi uvicorn sqlalchemy psycopg2-binary redis numpy scikit-learn pandas

COPY . .

EXPOSE 3003

CMD ["uvicorn", "src.index:app", "--host", "0.0.0.0", "--port", "3003", "--reload"]
