import {me} from './api.js'
me().then(user=>{document.querySelector('#nick').textContent=user?.nick||''}).catch(()=>{})