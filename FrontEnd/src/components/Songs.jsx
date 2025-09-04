import { React , useState } from "react"
import { CiPause1 } from "react-icons/ci";  
import { FaPlay } from "react-icons/fa";
import "./MoodSongs.css"

export const MoodSongs = ({songs})=>{
    
    return (
        <div className="mood-songs">
            <h2>Recommended Songs</h2>
            
                {
                    songs.map((song , index)=>(
                        <div className="song" key={index}>
                           <div className="title">
                            <h3>{song.title}</h3>
                            <p>{song.artist}</p>
                           </div>
                           <div className="play-pause-button">
                            <CiPause1 />
                            <FaPlay />
                           </div>
                        </div>
                    ))
                }
           

        </div>
    )
}