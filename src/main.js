import './style.css'
import Dexie from 'dexie'

const db = new Dexie('customRecorder');
db.version(1).stores({
    counter: '++id, name, number'
})

document.addEventListener('DOMContentLoaded', ()=>{

    let Display = document.getElementById('counterDisplay')
    getStoredCounter(Display)

    document.getElementById('newCounter').addEventListener('click', (e)=>{
        addCounter(Display)
        // let [counterName, counterNumber] = 
        // addCounter(Display)
    })
})

async function getStoredCounter(display) {
    const counters = await db.counter.toArray();
    // console.log(counters)
    counters.forEach(el => {renderCounter(display, el.name, el.number, el.id)})
}

function addCounter(display){

    const inputForm = document.createElement('form')
    inputForm.classList.add('flex', 'flex-col')
    inputForm.setAttribute('id', 'getData')
    inputForm.addEventListener('submit', async (e)=>{
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const values = Object.fromEntries(data.entries());
        const {counterName, counterNumber} = {...values}

        const divId = await db.counter.add({
            name: counterName,
            number: counterNumber,
        })

        // update it in DB
        // render the counter
        renderCounter(display, counterName, counterNumber, divId)

        document.getElementById('modal').innerHTML = ''
        document.getElementById('modal').style.display = 'none'
    })
    inputForm.innerHTML = `
        <h2 class="uppercase text-xl text-primary-white font-primary-heading">New Counter</h2>
        <input type="text" name="counterName" id="counterName" class="text-xl focus:outline-0 border-b-2 mb-4 text-primary-white/60" autofocus placeholder="Name">
        <input type="text" name="counterNumber" id="counterNumber" class="text-xl focus:outline-0 border-b-2 mb-4 text-primary-white/60" placeholder="Counter">
        <input type="submit" value="submit" class="border-2 border-primary-purple w-full bg-primary-purple rounded-xl text-sm text-primary-white cursor-pointer p-2 focus:outline-0 focus:border-primary-white">
    `

    document.getElementById('modal').appendChild(inputForm)
    document.getElementById('modal').style.display = 'flex'

}

async function renderCounter(display, title=null, count=0, divId=1) {

    // counterData()
    renderCard(display, title, count, divId)
    document.getElementById(`${divId}decrement`).addEventListener('click', async (e)=>{
        // console.log('called div operation')
        const currentCounterDiv = document.getElementById(`${divId}counter`)
        let currentCount = Number(currentCounterDiv.innerHTML)
        
        if (currentCount > 1) {
            currentCounterDiv.innerHTML = currentCount - 1
            await db.counter.update(divId, {number: currentCount - 1})
        }
        else {
            document.getElementById(`counterDisplay`).removeChild(document.getElementById(`${divId}`))
            await db.counter.delete(divId)
        }
    })
    document.getElementById(`${divId}close`).addEventListener('click', async (e)=>{
        document.getElementById(`counterDisplay`).removeChild(document.getElementById(`${divId}`))
        await db.counter.delete(divId)
    })
    
}

function renderCard(display, title, count, divId){
    display.innerHTML += `
        <div class="counterDiv" id="${divId}">
          <h2 class="counterHead">${title}</h2>
          <div class="counterNumber" id="${divId}counter">${count}</div>
          <div class="counterButtonGroup">
            <button class="counterDecrementButton" id="${divId}decrement">-1</button>
            <button class="counterCloseButton" id="${divId}close">close</button>
          </div>
        </div>
    `
}