import {createServer} from 'node:http';
import {serve} from './preview.mjs';
const port=Number(process.env.PORT)||5173;
createServer(serve).listen(port,'127.0.0.1',()=>console.log('Local preview http://127.0.0.1:'+port));
