import React from "react"; import {registerRoot, Composition} from "remotion"; import {Film, FRAMES} from "./film";
registerRoot(()=> <Composition id="film" component={Film} durationInFrames={FRAMES} fps={30} width={1920} height={1080}/>);
