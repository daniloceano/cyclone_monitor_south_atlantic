import React from "react"; import {registerRoot, Composition} from "remotion"; import {Film, FRAMES} from "./film"; import {Film2, FRAMES2} from "./film2";
registerRoot(()=> <><Composition id="film" component={Film} durationInFrames={FRAMES} fps={30} width={1920} height={1080}/><Composition id="film2" component={Film2} durationInFrames={FRAMES2} fps={30} width={1920} height={1080}/></>);
