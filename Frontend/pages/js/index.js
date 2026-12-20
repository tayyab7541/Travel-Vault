import { nav_bar,footer } from "./nav_footer.js";
document.addEventListener("DOMContentLoaded",()=>{
  
nav_bar(); //for making the navbar
footer(); //for making footer 
  loadTrips();
 document.querySelector("footer").classList.add("fixed"); //this is to make footer fixed while loading the content 

function days_counting(start_day,end_day){ //for days counting
const start = new Date(start_day); //converts the string date to original data which is stored in milliseconds form in js 
const end = new Date(end_day); 
const MS_PER_DAY = 1000 * 60 * 60 * 24;//these are milliseconds in a day 
return  Math.round((end - start) / MS_PER_DAY) + 1; //counting total days 
}


let trips=[];
async function loadTrips() {
    try {
        const res = await fetch(`http://${window.location.hostname}:80/getcards`, {
            method: "GET",
            credentials: "include"
        });
        const data = await res.json();

        if (!data.success) {
            window.location.href = "/";
            return;
        }

        trips = data.cards || [];
        trips = trips.filter((trip, index, arr) => //trip is individual object and index is the index of that objec and arr is the whole arra of objects 
                               index === arr.findIndex(item =>
                                item.trip_name === trip.trip_name
                              ));
       if(trips.length!==0)
       {
        document.querySelector("footer").classList.remove("fixed");
       }
        elements_creation(trips);
    } catch (err) {
        console.error("Error fetching trips:", err);
    }
}




function applying_Filter(e){  //filter functionlity

let filtered = trips.filter((item) =>item.trip_name.toLowerCase().includes(e.target.value.toLowerCase()));
let result = filtered.sort((a,b)=>a.trip_name>b.trip_name);

if(result.length===0) // no match exists remove all the elements
{
   let list = document.querySelectorAll(".main .card");
  list.forEach((item)=>{
    document.querySelector(".main").removeChild(item); //removing the DOM Elements to add new elements
  })
}
if(result.length!==0)
{
  //getting all the cards
  let list = document.querySelectorAll(".main .card");

  list.forEach((item)=>{
    document.querySelector(".main").removeChild(item); //removing the DOM Elements to add new elements
  })
  
elements_creation(result);
}
}

document.querySelector("#Filter").addEventListener("input",applying_Filter)  //filter event listener

// XXXXXXXXXXXXXXXXXX creation of humbrgur menue XXXXXXXXXXXXXXXXXXXX

let a=document.querySelectorAll("header a");//acessing the links in header

document.querySelector("header").addEventListener("click",(e)=>{ //applying the listener on parent event delegation 

if(e.target!==document.querySelector("#btn_humbergur")) return;  
document.querySelector("header").classList.toggle("head_bckg"); //setting background color

document.querySelector("#btn_humbergur").classList.toggle("button_hide");

  a.forEach((a)=>{
        a.classList.toggle("hamburger");
 })});

//Applying reduce function here
document.querySelector("#days_spent").addEventListener("click",(e)=>{
let total_day=0;
trips.forEach((trip)=>{total_day+=days_counting(trip.trip_start_date,trip.trip_end_date)});
let label=document.querySelector("#total_days");
label.textContent=total_day;
label.classList.add("total_days");
})

 function Sorting(e)
 {
  
 if(e.target.value==1) //sorting elements according to numbered criteria
 {
   let result=trips.sort((a,b)=>{
    if(days_counting(a.trip_start_date,a.trip_end_date)>days_counting(b.trip_start_date,b.trip_end_date)) return 1;
    else if(days_counting(a.trip_start_date,a.trip_end_date)<=days_counting(b.trip_start_date,b.trip_end_date)) return -1;
   });
  

 //getting all the cards
  let list = document.querySelectorAll(".main .card");
  list.forEach((item)=>{
    document.querySelector(".main").removeChild(item); //removing the DOM Elements to add new elements
  })

  elements_creation(result);

 }
 else if(e.target.value==0) //sorting the elements according to alphabatical order
 {
  let result=trips.sort((a,b)=>{
    if(a.trip_name>b.trip_name) return 1;
    else if(a.trip_name<=b.trip_name) return -1;
   });

 //getting all the cards
  let list = document.querySelectorAll(".main .card");
  list.forEach((item)=>{
    document.querySelector(".main").removeChild(item); //removing the DOM Elements to add new elements
  })
  elements_creation(result);

 }

 }

 //Sorting the elements according to different criterias
 document.querySelector("#sort").addEventListener("change",Sorting);


 //|||||||XXXXXXXXXXXXXXXXX  function for creation of elements  XXXXXXXXXXXXXXXXXXX|||||||||||||||
 
 


function elements_creation(list)
{
let src=0;

let main=document.querySelector(".main");

main.classList.add("disp"); //to set the display of cards in column direction

list.forEach((trip)=>{

let parent_div=document.createElement("div");
parent_div.classList.add("card");
parent_div.classList.add("border"); //to give border round the card

let div_img=document.createElement("div");

div_img.classList.add("marg_padd");

let div_description=document.createElement("div");

div_description.classList.add("justify");

div_description.classList.add("marg_padd");

let img=document.createElement("img");

let anchor=document.createElement("a");

img.setAttribute("src",trip.image_url);

img.setAttribute("alt",trip.image_name);

img.classList.add("img_style");

anchor.setAttribute("href","./01-Trips.html#galleries");
anchor.classList.add("display");
anchor.appendChild(img);

div_img.appendChild(anchor);

let h3=document.createElement("h3");

h3.textContent=trip.trip_name;

let day=document.createElement("h4");

const days = days_counting(trip.trip_start_date,trip.trip_end_date)
day.textContent="Days Spent:"+days;

div_description.appendChild(h3);

div_description.appendChild(day);

parent_div.appendChild(div_img);

parent_div.appendChild(div_description);
parent_div.setAttribute("id","c"+src);
main.append(parent_div);
})

}

});

