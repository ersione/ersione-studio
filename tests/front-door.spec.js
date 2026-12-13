import {test,expect} from '@playwright/test';
import {PerspectiveCamera,Vector3} from 'three';
import {frontDoor} from '../src/house-world.js';

for(const fallback of [false,true]){
  test.describe('front door '+(fallback?'flat':'WebGL'),()=>{
    test.beforeEach(async({page})=>{
      if(fallback)await page.addInitScript(()=>{
        const context=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...args){
          return type.startsWith('webgl')?null:context.call(this,type,...args);
        };
      });
    });
    test('click the wooden door itself and walk to it with the keyboard',async({page})=>{
      await page.setViewportSize({width:1440,height:1000});
      await page.goto('/?place=house');
      const canvas=page.locator('.room canvas');
      await expect(canvas).toBeVisible({timeout:18000});
      const rect=await canvas.boundingBox();
      const ratio=fallback?1080/680:rect.width/rect.height;
      const camera=new PerspectiveCamera(36,ratio,.1,100);
      camera.position.set(13,14,17);camera.lookAt(0,.4,0);camera.updateMatrixWorld();
      const point=new Vector3(frontDoor.x,frontDoor.y,frontDoor.z).project(camera);
      const width=Math.min(rect.width,rect.height*ratio),height=width/ratio;
      await page.mouse.click(rect.x+rect.width/2+point.x*width/2,rect.y+rect.height/2-point.y*height/2);
      await expect(page.locator('.sky-ready')).toBeVisible({timeout:18000});
      await page.keyboard.press('e');
      await expect(page.getByRole('dialog',{name:'작업실 안내'})).toBeVisible();
      await page.keyboard.press('e');
      await expect(canvas).toBeVisible({timeout:18000});
      await page.keyboard.down('ArrowLeft');
      await expect(page.locator('.interact')).toContainText('현관으로 나가기',{timeout:18000});
      await page.keyboard.up('ArrowLeft');
      await page.keyboard.press('e');
      await expect(page.locator('.sky-ready')).toBeVisible({timeout:18000});
      await expect(page.getByLabel('캐릭터 위치')).toHaveText('작업실');
    });
    test('phone-sized door tag accepts taps and Enter',async({page})=>{
      await page.setViewportSize({width:375,height:812});
      await page.goto('/?place=house');
      const exit=page.getByRole('button',{name:'현관으로 나가기',exact:true});
      await expect(page.locator('.room canvas')).toBeVisible({timeout:18000});
      await expect(exit).toBeInViewport({ratio:1});
      await exit.tap();
      await expect(page.locator('.sky-ready')).toBeVisible({timeout:18000});
      await page.locator('.interaction-prompt').tap();
      await page.getByRole('dialog',{name:'작업실 안내'}).getByRole('button',{name:'들어가기'}).tap();
      await expect(page.locator('.room canvas')).toBeVisible({timeout:18000});
      await exit.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('.sky-ready')).toBeVisible({timeout:18000});
    });
  });
}
test.use({hasTouch:true,reducedMotion:'reduce'});
