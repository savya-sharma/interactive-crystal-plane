varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec2 uMouse;
uniform float uHover;

void main() {
    float blocks = 10.0;
    vec2 blockUv = floor(vUv*blocks)/blocks;  //now values between 0 to 1 
    vec2 mouse = vec2(0.5, 0.5); // centered mouse
    float distance = length(blockUv - uMouse);
    float effect = smoothstep(0.4, 0.0, distance);
    vec2 distortion = vec2(0.2) * effect;

    vec4 texture = texture2D(uTexture, vUv + distortion*uHover);
    gl_FragColor = texture;
}