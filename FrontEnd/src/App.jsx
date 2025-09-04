import { useState } from 'react'

import './App.css'
import FaceExpressionDetector from './components/FacialExpression'
import { MoodSongs } from './components/Songs'
import CameraTest from './components/CameraDetect'

function App() {

  const [songs , setSongs] = useState([
          {
              title: "test-title",
              artist: "test-artist",
              url: "test-url",
          },
          {
              title: "test-title-2",
              artist: "test-artist-2",
              url: "test-url-2",
          },
          {
              title: "test-title-3",
              artist: "test-artist-3",
              url: "test-url-3",
          }
      ]);

  return (
    <>
    
      <FaceExpressionDetector setSongs={setSongs}/>
      <MoodSongs songs={songs}/>
{/* <CameraTest/> */}
    </>
  )
}

export default App
