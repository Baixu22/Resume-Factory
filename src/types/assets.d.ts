/* Type declarations for 3D model / asset imports */

declare module '*.glb' {
  const src: string;
  export default src;
}

declare module '*.gltf' {
  const src: string;
  export default src;
}

declare module '*.fbx' {
  const src: string;
  export default src;
}

declare module '*.obj' {
  const src: string;
  export default src;
}

/* Extend JSX IntrinsicElements for @react-three/drei meshLine */
declare namespace JSX {
  interface IntrinsicElements {
    meshLineGeometry: any;
    meshLineMaterial: any;
  }
}
