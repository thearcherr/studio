import {
  OrbitControls,
  PerspectiveCamera,
  useFBX,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useControls } from "leva";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { BlendFunction } from "postprocessing";
import vertex from "./shaders/vertex.glsl";
import fragment from "./shaders/fragment.glsl";

export default function Experience() {
  const room = useGLTF("./models/room.glb");

  const studio_light = useGLTF("./models/studio_light.glb");

  const tripod = useGLTF("./models/tripod.glb");

  const character = useFBX("./models/charactar.fbx");

  const spotlight_tripod = useGLTF("./models/spotlight_tripod.glb");

  const ref = useRef(null);

  const texture = useTexture("/images/taylor.png");
  texture.flipY = true; // important for gltf models

  const shape = new THREE.Shape();
  shape.moveTo(0, 1); // top
  shape.lineTo(-1, -1); // bottom left
  shape.lineTo(1, -1); // bottom right
  shape.lineTo(0, 1); // back to start

  const geometry = new THREE.ShapeGeometry(shape);

  const mixer = new THREE.AnimationMixer(character);
  const action = mixer.clipAction(character.animations[0]);
  action.play();

  useFrame((state, delta) => {
    mixer.update(delta);
    if (ref) {
      ref.current.rotation.y += 0.01;
    }
  });

  return (
    <>
      <OrbitControls
        makeDefault
        maxPolarAngle={Math.PI / 2.5}
        minPolarAngle={Math.PI / 2.5}
        enableZoom={false}
      />
      <PerspectiveCamera
        makeDefault
        position={[0.3766, 0.5957, -2.9212]}
        fov={50}
      />
      <primitive object={room.scene} scale={0.01} receiveShadow />
      <primitive
        object={studio_light.scene}
        scale={0.3}
        position={[-0.6, 0.0, -0.95]}
        rotation={[0.0, 0.95, 0.0]}
      />
      <primitive
        object={tripod.scene}
        scale={0.25}
        position={[0.75, 0.0, -0.88]}
      />
      <RingLight />
      <primitive
        object={character}
        scale={0.0035}
        position={[0, 0, -0.37]}
        rotation={[0, 3.14, 0]}
        ref={ref}
        castShadow
      />
      <CeilingLight
        scale={0.05}
        position={[1.1, 0.63, 0.0]}
        rotation={[5, 0, -1.56]}
      />
      <CeilingLight
        scale={0.05}
        position={[-1.078, 0.63, 0.3]}
        rotation={[5, 0, 1.56]}
      />
      <spotLight
        position={[0, 2.5, 1]}
        angle={0.3}
        penumbra={5}
        intensity={2000}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0001}
        receiveShadow
        color="blue"
      />
      <spotLight
        position={[0, 3.5, 1]}
        angle={0.3}
        penumbra={1}
        intensity={1500}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0001}
        receiveShadow
        color="#FF8C00"
      />
      <primitive
        object={spotlight_tripod.scene}
        scale={0.62}
        rotation={[0, -3.78, 0]}
        position={[-0.74, 0, -0.12]}
      />
      <mesh scale={1.1} position={[-0.81, 0.75, -0.11]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial
          emissive="#FF8C00"
          emissiveIntensity={20}
          color="#FF8C00"
          toneMapped={false} // important for bloom
        />
      </mesh>
      <mesh
        scale={0.12}
        position={[0, 0.74, 0.64]}
        rotation={[2.93, 0, 0]}
        geometry={geometry}
      >
        <meshStandardMaterial
          emissive="#3333ff"
          emissiveIntensity={10}
          color="#3333ff"
          toneMapped={false} // important for bloom
          wireframe={true}
        />
      </mesh>
      <mesh
        scale={0.24}
        position={[0, 0.74, 0.64]}
        rotation={[2.93, 0.0, 0.0]}
        geometry={geometry}
      >
        <meshStandardMaterial
          emissive="#ff9933"
          emissiveIntensity={10}
          color="#ff9933"
          toneMapped={false} // important for bloom
          wireframe={true}
        />
      </mesh>
      <mesh scale={0.32} position={[1.1, 0.49, -1.74]} rotation={[0, 1.63, 0]}>
        <planeGeometry args={[1, 1, 1]} />
        <shaderMaterial
          vertexShader={vertex}
          fragmentShader={fragment}
          side={THREE.DoubleSide}
          uniforms={{
            uTexture: { value: texture },
          }}
        />
      </mesh>
      <ambientLight intensity={1.0} />
      <directionalLight position={[-2.8, 2.14, 5.0]} intensity={4.34} />
      <directionalLight position={[3.5, 3.74, 0.0]} intensity={5.3} />
    </>
  );
}

function CeilingLight({ scale, position, rotation }) {
  const ceiling_light = useGLTF("./models/ceiling_light.glb");

  useEffect(() => {
    const { materials } = ceiling_light;
    materials["lamp_01"].emissive = new THREE.Color("white");
    materials["lamp_01"].emissiveIntensity = 4.0;
    materials["lamp_01"].side = 2;
    materials["lamp_01"].needsUpdate = true;
  }, []);

  return (
    <primitive
      object={ceiling_light.scene.clone()}
      scale={scale}
      position={position}
      rotation={rotation}
    />
  );
}

function RingLight() {
  return (
    <>
      {/* <EffectComposer>
        <Bloom
          intensity={0.25}
          luminanceThreshold={0.1} // minimum brightness
          luminanceSmoothing={0.9} // transition
          blendFunction={BlendFunction.ADD}
        />
      </EffectComposer> */}

      <mesh
        scale={0.01}
        position={[0.75, 0.55, -0.88]}
        rotation={[0.34, -0.56, 0.0]}
      >
        <torusGeometry args={[10.431, 0.75, 16, 100, 6.28]} />
        <meshStandardMaterial
          color="white"
          emissive={"white"}
          emissiveIntensity={10.0}
          toneMapped={false} // important, lets emissive push into bloom
        />
      </mesh>
    </>
  );
}

/*
{
   {
    "x": 0.37660884141678863,
    "y": 0.5957006769178094,
    "z": -2.9212244733469492
}
} */

/*

    <primitive
        object={ceiling_light.scene}
        scale={0.05}
        position={[1.1, 0.63, 0.0]}
        rotation={[5, 0, -1.56]}
      />
      */
