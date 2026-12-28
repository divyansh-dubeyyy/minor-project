import cv2
import numpy as np
import csv
import os
import time

def generate_sample_media(output_dir=None):
    """
    Generates synthetic sample video footage (sample_bus_feed.mp4) 
    and matching GPS logs (sample_gps_log.csv) for Level 1/2 demo testing.
    """
    if output_dir is None:
        output_dir = os.path.dirname(__file__)

    video_path = os.path.join(output_dir, "sample_bus_feed.mp4")
    gps_path = os.path.join(output_dir, "sample_gps_log.csv")

    width, height = 800, 450
    fps = 20
    duration_sec = 10
    total_frames = fps * duration_sec

    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(video_path, fourcc, fps, (width, height))

    # Base GPS coordinates (MG Road, Bengaluru)
    base_lat = 12.974000
    base_lon = 77.607000

    gps_data = []

    print(f"Generating synthetic bus video: {video_path}...")
    start_timestamp = time.time()

    for i in range(total_frames):
        # Create road frame background
        frame = np.full((height, width, 3), (70, 70, 70), dtype=np.uint8)

        # Draw road lanes
        cv2.rectangle(frame, (100, 0), (700, height), (50, 50, 50), -1)
        # Lane divider lines
        line_offset = (i * 10) % 40
        for y in range(-40 + line_offset, height, 40):
            cv2.line(frame, (400, y), (400, y + 20), (255, 255, 255), 3)

        # Draw Pothole at frame 40-70
        if 40 <= i <= 75:
            cv2.ellipse(frame, (300, 250), (45, 25), 0, 0, 360, (20, 20, 20), -1)
            cv2.ellipse(frame, (300, 250), (48, 28), 0, 0, 360, (100, 100, 100), 2)
            cv2.putText(frame, "TEST DEFECT: POTHOLE", (230, 210), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 1)

        # Draw Damaged Signage at frame 100-140
        if 100 <= i <= 140:
            cv2.rectangle(frame, (620, 100), (680, 160), (0, 200, 255), -1)
            cv2.line(frame, (650, 160), (650, 300), (150, 150, 150), 5)
            cv2.putText(frame, "DAMAGED SIGN", (590, 90), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 255, 255), 1)

        # Draw Moving Vehicle with License Plate (ANPR / Rash Driving target)
        veh_y = int(50 + (i * 3.5) % (height - 100))
        cv2.rectangle(frame, (420, veh_y), (540, veh_y + 90), (0, 120, 250), -1)
        # License plate box on rear bumper
        cv2.rectangle(frame, (445, veh_y + 65), (515, veh_y + 85), (255, 255, 255), -1)
        cv2.putText(frame, "KA01AB1234", (447, veh_y + 79), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.35, (0, 0, 0), 1)

        # Frame HUD
        cv2.putText(frame, f"BUS ONBOARD CAMERA | Frame: {i}/{total_frames}", (20, 30), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        out.write(frame)

        # GPS log synthesis (exact road coordinates, no artificial drift)
        timestamp_iso = time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime(start_timestamp + (i / fps)))
        lat = base_lat
        lon = base_lon
        gps_data.append([i, timestamp_iso, lat, lon, 32.5])

    out.release()

    # Write GPS CSV file
    with open(gps_path, mode='w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(["frame_index", "timestamp", "lat", "lon", "speed_kmh"])
        writer.writerows(gps_data)

    print(f"Generated sample GPS log: {gps_path}")
    return video_path, gps_path

if __name__ == "__main__":
    generate_sample_media()
