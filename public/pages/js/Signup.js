document.addEventListener("DOMContentLoaded",()=>{

const name_regx=/^[A-Za-z]+$/;
const number=/^03\d{9}$/;
const email=/^[a-z]+[A-Z]*[0-9]*[\.+_-]*@[a-z]+[\.][a-z]{3}$/
document.querySelector("#F_name").addEventListener("blur",f_name);
document.querySelector("#L_name").addEventListener("blur",L_name);
document.querySelector("#Father_name").addEventListener("blur",father_name);
document.querySelector("#phone_number").addEventListener("blur",phone_number);
document.querySelector("#email").addEventListener("blur",email_Check)
document.querySelector("#password").addEventListener("blur",password_check);

let check=[0,0,0,0,0,0];
    const input=document.querySelectorAll("input")
    for(const inp of input)
    {
       inp.addEventListener("blur",(e)=>{
        e.target.classList.add("border_black");
    });
    }
    function f_name(e){
        
        if(!name_regx.test(e.target.value))
        {
            e.target.classList.remove("border_black");
            e.target.classList.add("border_red");
            check[0]=false;
        }
        else{
            check[0]=true;
            e.target.classList.add("border_black");
            e.target.classList.remove("border_red");
        }
    }
      function L_name(e){
        if(!name_regx.test(e.target.value))
        {
            e.target.classList.add("border_red");
            e.target.classList.remove("border_black");
            check[1]=false;
        }
         else{
            check[1]=true;
            e.target.classList.add("border_black");
            e.target.classList.remove("border_red");

        }
    }
      function father_name(e){
        if(!name_regx.test(e.target.value))
        {
            e.target.classList.add("border_red");
            e.target.classList.remove("border_black");

            check[2]=false;
        }
         else{
            check[2]=true;
            e.target.classList.remove("border_red");

            e.target.classList.add("border_black");
        }
    }
    function phone_number(e){
        if(!number.test(e.target.value))
        {
            e.target.classList.add("border_red");
            e.target.classList.remove("border_black");

            check[3]=false;
        }
         else{
            check[3]=true;
            e.target.classList.remove("border_red");

            e.target.classList.add("border_black");
        }
    }
    function email_Check(e){

        document.querySelector("#show_message").textContent="";

        if(!email.test(e.target.value))
        {
            e.target.classList.add("border_red");
            check[4]=false;
            e.target.classList.remove("border_black");

        }
         else{
            check[4]=true;
            e.target.classList.add("border_black");
            e.target.classList.remove("border_red");

        }
    
    }
    function password_check(e)
    {
    if(e.target.value.length<6)
    {

            document.querySelector("#password").classList.remove("border_black");
           document.querySelector("#password").classList.add("border_red");
            check[5]=false;
    }
    else{
         check[5]=true;
           document.querySelector("#password").classList.add("border_black");
           document.querySelector("#password").classList.remove("border_red");
    }
}
    document.querySelector("#submit").addEventListener("click",async (e)=>{
         e.preventDefault();
            if(!check.every(Boolean)){
                return;
            }
        
        try{
        let response=await fetch ("/signup",{
            method:'post',
            headers:{"content-type":"Application/Json" },
            credentials: "include",
            body:JSON.stringify({
                F_name:document.querySelector("#F_name").value,
                L_name:document.querySelector("#L_name").value,
                Father_name:document.querySelector("#Father_name").value,
                phone_number:document.querySelector("#phone_number").value,
                highest_qualifications:document.querySelector("#qualification").value,
                gender:document.querySelector('input[name="gender"]:checked').value,
                email:document.querySelector("#email").value,
                password:document.querySelector("#password").value,

            })
      });

       let data = await response.json();
       if (data.success) 
        {
         window.location.href = "/";
        }
       else{
        document.querySelector("#show_message").textContent="Email OR Phone number already exists";
       }
    }
    catch(error)
    {
        document.querySelector("#show_message").textContent="Invalid Credentials";
    }

     
    
    });

})