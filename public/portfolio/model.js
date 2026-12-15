const model=(fixed,price,unit)=>fixed>0&&price>=0&&unit>=0&&[fixed,price,unit].every(Number.isSafeInteger)?{contribution:price-unit,count:price>unit?Math.ceil(fixed/(price-unit)):null}:null

