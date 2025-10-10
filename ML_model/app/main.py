from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router as api_router
from typing import List
import cv2
import numpy as np
from app.app import process_images_from_arrays 
from app.temp import temp_function
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"], 
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the FastAPI project!"}


def image_processing(images: List[UploadFile]):
    # Read image bytes and convert to numpy arrays
    image_arrays = []
    for img in images:
        img_bytes = img.file.read()
        np_arr = np.frombuffer(img_bytes, np.uint8)
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        image_arrays.append(image)
    # Call the processing function
    counts = process_images_from_arrays(image_arrays)
    return {"vehicle_counts": counts}

@app.post("/predict")
async def predict(
    images: List[UploadFile] = File(..., description="Upload 4 images")
):
    try:
        if len(images) != 4:
            return {"error": "Exactly 4 images are required."}
        
        print(f"Received {len(images)} images for processing")
        result = image_processing(images)
        print(f"Processing result: {result}")
        return result
    except Exception as e:
        print(f"Error in predict endpoint: {e}")
        return {"error": f"Processing failed: {str(e)}"}

app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)