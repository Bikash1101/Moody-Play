import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import "./FacialExpression.css";
import axios from 'axios'

const FaceExpressionDetector = ({setSongs}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [expression, setExpression] = useState("Detecting...");
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);

  // Load available cameras
  const loadDevices = async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = allDevices.filter((d) => d.kind === "videoinput");
      setDevices(videoDevices);

      if (videoDevices.length > 0) {
        setSelectedDeviceId(videoDevices[0].deviceId);
      }
    } catch (err) {
      console.error("Error loading devices:", err);
    }
  };

  // Start webcam with selected camera
  const startVideo = async (deviceId) => {
    try {
      const constraints = deviceId
        ? { video: { deviceId: { exact: deviceId } } }
        : { video: true };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch((err) => console.error("Play error:", err));
      }
    } catch (err) {
      console.error("Camera not accessible:", err);
    }
  };

  // Load models once
  useEffect(() => {
    loadDevices();

    const loadModels = async () => {
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      await faceapi.nets.faceExpressionNet.loadFromUri("/models");
      console.log("✅ Models loaded successfully");
    };

    loadModels();
  }, []);

  // Restart video if user selects another camera
  useEffect(() => {
    if (selectedDeviceId) {
      startVideo(selectedDeviceId);
    }
  }, [selectedDeviceId]);

  // Detect mood function (runs on button click)
  const detectMood = async () => {
    if (!videoRef.current) return;

    const canvas = canvasRef.current;
    const displaySize = { width: 640, height: 480 };
    faceapi.matchDimensions(canvas, displaySize);

    const detections = await faceapi
      .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
      .withFaceExpressions();

    const resizedDetections = faceapi.resizeResults(detections, displaySize);

    // Clear previous drawings
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw detections & expressions
    faceapi.draw.drawDetections(canvas, resizedDetections);
    faceapi.draw.drawFaceExpressions(canvas, resizedDetections);

    if (detections.length > 0) {
      const expressions = detections[0].expressions;
      let maxValue = 0;
      let dominantExpression = "neutral";

      for (let [key, value] of Object.entries(expressions)) {
        if (value > maxValue) {
          maxValue = value;
          dominantExpression = key;
        }
      }

      setExpression(dominantExpression);
      // console.log("😀 Detected Expression:", dominantExpression);

      axios.get(`http://localhost:3000/songs?mood=${dominantExpression}`)
      .then(response=>{
        console.log(response.data);
        setSongs(response.data.songs)
      })
    } else {
      setExpression("No face detected");
      console.log("⚠️ No face detected");
    }
  };

  return (
    <div className="mood-element">
      

      <div style={{ position: "relative", display: "inline-block" }}>
        <video
          ref={videoRef}
          width="640"
          height="480"
          autoPlay
          muted
          playsInline
          style={{ background: "black", objectFit: "cover" }}
          className="user-video-feed"
        />
        <canvas
          ref={canvasRef}
          width="640"
          height="480"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            pointerEvents: "none",
            backgroundColor: "transparent", // 👈 canvas transparent
          }}
        />
      </div>

      {/* Detect Button */}
      <button onClick={detectMood} className="Detect-Button">
        Detect Mood
      </button>

      {/* Show detected expression */}
      <p>Current Expression: {expression}</p>
    </div>
  );
};

export default FaceExpressionDetector;
