export const FILM_FILTERS=Object.freeze(['clean','retro','manga','noir','vhs','cinema']);
export function createFilmFilters(THREE,renderer){
 const target=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});const size=new THREE.Vector2();
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,2);camera.position.z=1;
 const material=new THREE.ShaderMaterial({uniforms:{image:{value:target.texture},mode:{value:0},resolution:{value:size},clock:{value:0}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 uv0; uniform sampler2D image; uniform int mode; uniform vec2 resolution; uniform float clock;
 void main(){vec2 p=uv0; if(mode==1){vec2 grid=vec2(480.,max(1.,480.*resolution.y/resolution.x));p=(floor(p*grid)+.5)/grid;} vec3 c=texture2D(image,p).rgb;float l=dot(c,vec3(.2126,.7152,.0722));
 if(mode==1)c=floor(c*15.+.5)/15.;
 if(mode==2){float v=floor(l*5.+.5)/5.;c=mix(vec3(.045,.035,.07),vec3(.94,.88,.77),v);}
 if(mode==3)c=vec3(clamp((l-.5)*1.4+.5,0.,1.));
 if(mode==4){float shift=1.5/resolution.x;c.r=texture2D(image,clamp(p+vec2(shift,0.),0.,1.)).r;c.b=texture2D(image,clamp(p-vec2(shift,0.),0.,1.)).b;c*=.94+.06*sin(p.y*resolution.y*3.14159);}
 if(mode==5){c=mix(vec3(l),c,.85);c*=vec3(1.06,1.01,.94);c*=1.-.32*dot(p-.5,p-.5);}
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
 #include <colorspace_fragment>
 }`});scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));let current='clean';
 function select(id){if(!FILM_FILTERS.includes(id))return false;current=id;material.uniforms.mode.value=FILM_FILTERS.indexOf(id);return true;}
 function render(world,view){if(current==='clean'){renderer.render(world,view);return;}renderer.getDrawingBufferSize(size);if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y);const previous=renderer.getRenderTarget();try{renderer.setRenderTarget(target);renderer.render(world,view);renderer.setRenderTarget(previous);renderer.render(scene,camera);}finally{renderer.setRenderTarget(previous);}}
 return {select,render,get current(){return current;}};
}
