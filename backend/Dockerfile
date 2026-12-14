FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN mkdir -p /app/uploads

ARG BACKEND_PORT=8000
ENV BACKEND_PORT=$BACKEND_PORT

EXPOSE ${BACKEND_PORT}

CMD ["python", "run.py"]
