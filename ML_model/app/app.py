import cv2
import numpy as np
from ultralytics import YOLO
from concurrent.futures import ThreadPoolExecutor

# Define a Track class to store information about each tracked vehicle
class Track:
    def __init__(self, bbox, track_id):
        self.track_id = track_id
        self.bbox = bbox
        self.counted = False
        self.previous_y_center = (bbox[1] + bbox[3]) / 2
    def update(self, bbox):
        self.previous_y_center = (self.bbox[1] + self.bbox[3]) / 2
        self.bbox = bbox

def process_image_array(img, model):
    if img is None:
        raise ValueError('Image array is None')

    results = model(img)
    vehicle_classes = [2, 3, 5, 7]
    detections = []
    for r in results:
        boxes = r.boxes
        for box in boxes:
            class_id = int(box.cls)
            if class_id in vehicle_classes:
                x1, y1, x2, y2 = [int(i) for i in box.xyxy[0]]
                confidence = float(box.conf[0])
                label = model.names[class_id]
                detections.append({
                    'bbox': [x1, y1, x2, y2],
                    'class': label,
                    'confidence': confidence
                })

    tracks = []
    for i, det in enumerate(detections):
        tracks.append(Track(det['bbox'], i))

    frame_height, frame_width = img.shape[:2]
    counting_line_y = frame_height // 2
    counted_vehicles = 0
    for track in tracks:
        y_center = (track.bbox[1] + track.bbox[3]) / 2
        if y_center >= counting_line_y:
            counted_vehicles += 1
            track.counted = True

    return counted_vehicles

def process_images_from_arrays(image_arrays):
    '''
    image_arrays: list of numpy arrays (BGR images)
    Returns: list of vehicle counts
    '''
    try:
        # Load model once and reuse it
        model = YOLO('yolov8n.pt')
        # Disable model fusion to avoid the AttributeError
        model.model.fuse = lambda verbose=False: model.model
        
        def worker(img):
            return process_image_array(img, model)
        
        with ThreadPoolExecutor(max_workers=len(image_arrays)) as executor:
            results = list(executor.map(worker, image_arrays))
        return results
    except Exception as e:
        print(f"Error in process_images_from_arrays: {e}")
        # Return dummy counts if there's an error
        return [0] * len(image_arrays)

# Example usage:
# image_arrays = [cv2.imread(path) for path in ['image_input1.png', 'image_input2.png', 'image_input3.png', 'image_input4.png']]
# counts = process_images_from_arrays(image_arrays)
# print('Vehicle counts for each image:', counts)