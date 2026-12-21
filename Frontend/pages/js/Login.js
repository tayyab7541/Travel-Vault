document.addEventListener("DOMContentLoaded",()=>{

    document.querySelector("#signup").addEventListener("click",()=>{
        window.location.href = "/pages/html/Signup.html";
    });

    document.querySelector("#login").addEventListener('click',async(e)=>{
         e.preventDefault();
    let email_reg_ex= /^[a-z]+[0-9a-zA-Z]*[\.]?@[a-z]+\.[a-z]+$/;

        let email=document.querySelector("#email").value.trim(); //getting email from form

        let password=document.querySelector("#password").value.trim(); //getting password from form
        if(!email) //to see whethe the field is left empty or not 
        {
         document.querySelector("#email").classList.remove("black_border");
         document.querySelector("#email").classList.add("red_border");
         e.preventDefault();
        }
        else {
         document.querySelector("#email").classList.remove("red_border");
         document.querySelector("#email").classList.add("black_border");

        }
        if(!password||password.length<6) //to see whether the field is left empty or not 
        {
         document.querySelector("#password").classList.remove("black_border");
         document.querySelector("#password").classList.add("red_border");
         e.preventDefault();
         return;
        }
        else {
         document.querySelector("#password").classList.remove("red_border");
         document.querySelector("#password").classList.add("black_border");
            
        }

        if(email===password) 
        {
         document.querySelector("#password").classList.remove("black_border");
         document.querySelector("#password").classList.add("red_border");
         e.preventDefault();
         return;
        }
        if(email_reg_ex.test(email)){ //checking wheather email is in correct format or not

      let response=await fetch ("/login",{
            method:'post',
            headers:{"content-type":"Application/Json" },
            credentials: "include",
            body:JSON.stringify({
                email:email,
                password:password
            })
      });
      
      let data = await response.json();
      if(!data.success){
        window.location.href="../Frontend/pages/html/Signup.html";
      }
      else{
           window.location.href = "../Frontend/pages/html/index.html";
            }
    }
    else{
         document.querySelector("#email").classList.remove("black_border");
          document.querySelector("#email").classList.add("red_border");
         e.preventDefault();
    }
    });

});