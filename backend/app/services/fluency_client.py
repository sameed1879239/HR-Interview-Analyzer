import requests

def get_fluency_score_from_model(metrics):

    try:
        response = requests.post(
            "http://localhost:8001/predict_fluency",
            json=metrics
        )

        return response.json()["fluency_score"]

    except Exception as e:
        print("Fluency Service Error:", e)
        return 0