import React,{useEffect,useRef,useState} from 'react'
import {Platform,AppState} from 'react-native'
import * as Location from 'expo-location'
import {Pedometer} from 'expo-sensors'
import {api,type Props} from './client'
import {Bar,Btn,Card,Head,Note,T,Title} from './ui'
export type WalkingProvider={subscribe:(receive:(steps:number)=>void)=>Promise<{remove:()=>void}>}
const motion:WalkingProvider={async subscribe(receive){
 if(Platform.OS==='web'||!(await Pedometer.isAvailableAsync()))throw Error('This device needs a supported native step counter. No distance credited.')
 if(!(await Pedometer.requestPermissionsAsync()).granted)throw Error('Allow motion access in device settings.')
 return Pedometer.watchStepCount(x=>receive(x.steps))
}}
function metres(a:Location.LocationObjectCoords,b:Location.LocationObjectCoords){
 const r=Math.PI/180
 return 6371000*Math.hypot((a.latitude-b.latitude)*r,Math.cos(a.latitude*r)*(a.longitude-b.longitude)*r)
}
export function Walk({s,run,save}:Props){
 const q=s.day.opportunities?.find(q=>q.kind==='Walk')
 const samples=useRef<number[][]>([]),stops=useRef<{remove:()=>void}[]>([]),epoch=useRef(0)
 const [ticket,K]=useState(''),[live,L]=useState(false),[message,M]=useState('')
 const today=s.day.walks??[],weekly=s.p.days.filter(d=>d.n>s.n-7).flatMap(d=>d.walks??[])
 const total=today.reduce((a,x)=>a+x.metres,0)
 function stop(){epoch.current++;for(const sub of stops.current)sub.remove();stops.current=[];L(false)}
 useEffect(()=>{const sub=AppState.addEventListener('change',a=>{if(a!=='active'&&stops.current.length)stop()});return ()=>{sub.remove();stop()}},[])
 async function start(){
 if(!q)return
 const i=++epoch.current
 if(Platform.OS==='web')throw Error('GPS and step verification require the native app.')
 if(!(await Location.requestForegroundPermissionsAsync()).granted)throw Error('Enable location while using the app to track walking.')
 const issued=await api('ticket',{exercise:'Walking',scope:q.key})
 let steps=0,previous=0,last:Location.LocationObject|undefined
 const start=Date.now()
 samples.current=[]
 try{
 const ped=await motion.subscribe(n=>steps=n)
 if(epoch.current!==i){ped.remove();return}
 stops.current.push(ped)
 const gps=await Location.watchPositionAsync({accuracy:Location.Accuracy.High,timeInterval:6000,distanceInterval:5},x=>{
 if(epoch.current!==i||x.mocked||x.timestamp<start)return
 if(last&&x.timestamp-last.timestamp>=3000){
 samples.current.push([x.timestamp-start,x.timestamp-last.timestamp,metres(last.coords,x.coords),steps-previous,Math.max(last.coords.accuracy??999,x.coords.accuracy??999)])
 M(steps+' steps · '+samples.current.length+' intervals · ±'+Math.round(x.coords.accuracy??999)+' m')
 }else if(last)return
 previous=steps;last=x
 if(x.timestamp-start>3500000)stop()
 },()=>{stop();M('GPS unavailable. Check device permissions.')})
 if(epoch.current!==i){gps.remove();return}
 stops.current.push(gps);K(issued.ticket);L(true);M('Acquiring GPS and step count…')
 }catch(e){stop();throw e}
 }
 return <><Title>Walking</Title><Card><Head>{total} / {q?.target??s.plan.walk} m</Head><Bar value={total*100/(q?.target??s.plan.walk)}/><Note>Last 7 days · {weekly.reduce((a,x)=>a+x.metres,0)} m</Note>
 {today.map(x=><T key={x.at}>{x.steps} steps · {x.seconds}s · {(x.seconds/60*1000/x.metres).toFixed(1)} min/km</T>)}</Card>
 <Note>Foreground only. Coordinates stay on this device. Distance, timing, step and accuracy intervals go to the server for checks. Keep the app open and stop within an hour.</Note><T>{message}</T>
 {ticket?<><Btn on={async()=>{stop();if(await save('verifyWalk',{ticket,samples:samples.current}))K('')}}>Stop and verify</Btn><Btn ghost on={()=>{stop();K('');M('')}}>Discard walk</Btn></>:<Btn disabled={s.plan.rest||q?.status!=='Allocated'} on={()=>run(start)}>Start walk</Btn>}
 {!live&&ticket&&<Note>Tracking stopped.</Note>}</>
}
