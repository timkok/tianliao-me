window.tlQR=function(container,url){
 const qr=qrcode(0,'M');qr.addData(url);qr.make();
 const n=qr.getModuleCount(), c=document.createElement('canvas'),g=c.getContext('2d'),unit=8;
 c.width=c.height=unit*(n+8);c.setAttribute('role','img');c.setAttribute('aria-label','当前筛选条件的二维码');c.className='tl-qr';
 g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#112441';
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))g.fillRect(unit*(j+4),unit*(i+4),unit,unit);
 container.replaceChildren(c)
};
