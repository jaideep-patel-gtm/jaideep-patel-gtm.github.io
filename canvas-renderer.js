// Project the same scene through the same perspective camera on devices without WebGL.
import {Vector3, Matrix4, Frustum} from './vendor/three.module.min.js';
export function canvasRenderer(element){
  const surface=document.createElement('canvas');surface.id=element.id;
  surface.setAttribute('aria-hidden','true');element.replaceWith(surface);
  const ctx=surface.getContext('2d');
  const transform=new Matrix4(), clip=new Matrix4(),frustum=new Frustum(),v=new Vector3();
  let width=1,height=1;
  function project(buffer,index){
    v.fromBufferAttribute(buffer,index).applyMatrix4(transform);
    if(v.z<=-1||v.z>=1||Math.abs(v.x)>1.6||Math.abs(v.y)>1.6)return false;
    v.x=(v.x+1)*width/2;v.y=(1-v.y)*height/2;return true;
  }
  function render(scene,camera){
    ctx.clearRect(0,0,width,height);scene.updateMatrixWorld();camera.updateMatrixWorld();
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(clip);
    scene.traverseVisible(obj=>{
      const mat=obj.material;if(!mat)return;
      if(!obj.isSprite&&!frustum.intersectsObject(obj))return;
      transform.multiplyMatrices(clip,obj.matrixWorld);
      const color=mat.color?.getStyle()||'#416080';
      ctx.globalAlpha=mat.opacity;ctx.strokeStyle=ctx.fillStyle=color;
      if(obj.isSprite){
        v.setFromMatrixPosition(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
        if(v.z>-.2)return;
        const radius=Math.min(height,Math.abs(obj.scale.x*height*camera.projectionMatrix.elements[5]/(4*v.z)));
        v.applyMatrix4(camera.projectionMatrix);
        const x=(v.x+1)*width/2,y=(1-v.y)*height/2;
        if(Math.abs(v.x)>2||Math.abs(v.y)>2||radius<.5)return;
        const grad=ctx.createRadialGradient(x,y,0,x,y,radius);
        grad.addColorStop(0,color);grad.addColorStop(.12,color);grad.addColorStop(.4,color.replace('rgb(','rgba(').replace(')',',0.25)'));grad.addColorStop(1,'transparent');
        ctx.fillStyle=grad;ctx.fillRect(x-radius,y-radius,2*radius,2*radius);return;
      }
      const pos=obj.geometry.attributes.position;
      if(obj.isPoints){
        for(let i=0;i<pos.count;i++)if(project(pos,i))ctx.fillRect(v.x,v.y,1.35,1.35);
        return;
      }
      ctx.beginPath();
      if(obj.isMesh){
        const idx=obj.geometry.index;
        for(let k=0;k<(idx?.count??pos.count);k+=3){
          let complete=true;
          for(let j=0;j<3;j++){
            if(!project(pos,idx?idx.getX(k+j):k+j)){complete=false;break;}
            if(j===0)ctx.moveTo(v.x,v.y);else ctx.lineTo(v.x,v.y);
          }
          if(complete)ctx.closePath();
        }
      }else{
        let pen=false;
        if(obj.type==='GridHelper'){ctx.strokeStyle='#22415b';ctx.globalAlpha=.24;}
        for(let i=0;i<pos.count;i++){
          if(!project(pos,i)){pen=false;continue;}
          if(!pen||(obj.isLineSegments&&i%2===0))ctx.moveTo(v.x,v.y);else ctx.lineTo(v.x,v.y);
          pen=true;
        }
      }
      ctx.stroke();
    });
    ctx.globalAlpha=1;
  }
  return {render,setPixelRatio(){},setSize(w,h){surface.width=width=w;surface.height=height=h;},
    setAnimationLoop(draw){function frame(t){draw(t);requestAnimationFrame(frame);}requestAnimationFrame(frame);}};
}
