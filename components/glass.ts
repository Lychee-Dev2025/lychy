// Analytic glass sphere. A camera ray intersects the surface, refracts
// through the luminous sheets inside, then picks up the studio lights.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  uv = p * 1.19;
  gl_Position = vec4(p,0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform vec3 rotation;
out vec4 outColor;
const vec3 blue = vec3(.035,.27,1.);
const vec3 green = vec3(.04,1.,.62);
const vec3 ice = vec3(.54,.89,1.);
mat2 turn(float a){
  float s=sin(a),c=cos(a);
  return mat2(c,s,-s,c);
}
float stripe(float x,float width){
  float v=x/width;
  return 1./(1.+v*v);
}
float noise(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float stars(vec2 p, float scale){
  vec2 g=p*scale;
  float r=noise(floor(g));
  return smoothstep(.94,1.,r)*(1.-smoothstep(.0,.32,length(fract(g)-.5)));
}
void main(){
  float d=length(uv);
  float aa=fwidth(d);
  vec3 n=vec3(uv,sqrt(max(0.,1.-d*d)));
  vec3 view=vec3(0.,0.,-1.);
  vec3 ray=refract(view,n,.76);
  vec3 r=reflect(view,n);
  vec2 key=normalize(vec2(-.76,.9)+rotation.xy*.3);
  vec2 light=normalize(vec2(.83,-.68)+rotation.yx*.3);
  float top=dot(uv,key), base=dot(uv,light);
  float left=dot(uv,vec2(-.92,-.39));
  float bottom=dot(uv,vec2(.25,-.97));
  float edge=1.-d;
  float fresnel=pow(1.-n.z,2.7);
  vec3 rim=mix(blue,green,smoothstep(.12,.9,base));
  float shine=.12+.74*pow(max(0.,top),4.)+.84*pow(max(0.,base),7.)+.25*max(0.,left);
  vec3 col=vec3(.005,.019,.052)+blue*.044;
  col+=blue*(.64*exp(-abs(top-1.)*5.)+.14*max(0.,left));
  col+=green*.37*exp(-abs(base-1.)*7.);
  // Internal sheets refract and fold toward the horizon.
  float path=-2.*dot(n,ray);
  mat2 yaw=turn(rotation.y);
  mat2 pitch=turn(rotation.x);
  mat2 roll=turn(-.53+rotation.z);
  for(int i=0;i<44;i++){
    float f=(float(i)+.5)/44.;
    vec3 p=n+ray*path*f;
    p.yz=pitch*p.yz;
    p.xz=yaw*p.xz;
    p.xy=roll*p.xy;
    float z=p.z;
    float x=p.x;
    float wave=.27*sin(4.5*x+2.35*z+1.25)+.2*sin(2.9*z-2.5*x-.7)+.1*cos(6.5*x-4.6*z)-.06;
    float h=p.y-wave;
    float fade=(.2+sin(f*3.14159))*(.5+.5*cos(3.8*z+.5));
    vec3 hue=mix(blue,green,smoothstep(-.16,.85,x-.6*z));
    float line = stripe(h,.002) + .6*stripe(h+.012,.0012);
    col+=hue*fade*(stripe(h,.14)*.029+stripe(h,.037)*.067+line*.41);
    col+=ice*line*line*fade*.19;
  }
  col+=ice*(stars(uv+ray.xy*.48,88.)*.54+stars(uv+ray.xy*.27,200.)*.44);
  // Curved strip lights, reflected caustics and a tight white rim.
  col+=blue*pow(max(0.,dot(r,normalize(vec3(-.56,.6,-.58)))),9.)*.48;
  col+=ice*pow(max(0.,dot(r,normalize(vec3(-.56,.6,-.58)))),63.)*.7;
  col+=rim*( .025+.46*shine)*stripe(edge-.023,.018);
  col+=rim*(.026+shine*.52)*stripe(edge-.061,.004);
  col+=ice*stripe(edge-.065,.002)*shine;
  col+=rim*stripe(edge-.119,.004)*(.035+.15*shine);
  col+=rim*.51*fresnel+ice*(.25+shine)*stripe(edge-.004,.003);
  float strip=dot(r,normalize(vec3(-.46,.45,-.75)));
  col+=ice*.47*stripe(strip-.89,.033)*smoothstep(.55,.95,top);
  col+=ice*.8*stripe(top-.964,.007)*smoothstep(.94,.99,d);
  col+=ice*.85*stripe(base-.986,.004)*smoothstep(.89,.98,d);
  col+=vec3(.55,.85,1.)*pow(max(0.,top),56.);
  col+=vec3(.54,1.,.79)*pow(max(0.,base),78.);
  col+=.051*(noise(gl_FragCoord.xy)-.5);
  outColor=vec4(col,1.-smoothstep(1.-aa,1.+aa,d));
}`;

export function sculpture(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
    premultipliedAlpha: false,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [kind, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) console.warn(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const rotation = gl.getUniformLocation(program, "rotation");
  return {
    render(x = 0, y = 0, z = 0) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3f(rotation, x, y, z);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}
