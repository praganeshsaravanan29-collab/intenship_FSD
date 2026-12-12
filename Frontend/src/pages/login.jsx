import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import Api from '../components/api';
import {jwtDecode} from 'jwt-decode' 

function App() {
 // const [email, setEmail] = useState("....")
 //  const [pass, setPass] = useState("")
//  function print(){
  //  console.log("printing inside the print function")
 //   console.log(email,pass)
  //}
  
 
  const[logindata,setlogindata]=useState({
    email:"",
    password:""
  })
  
  function handlechange(e){
    e.preventDefault();
    setlogindata({
      ...logindata,  
      [e.target.name]:e.target.value
    })
  }
  const navigate=useNavigate();

async function print(e) {
    e.preventDefault();
    try {
      const response = await Api.post("/api/auth/login", {
        email: logindata.email,
        password: logindata.password
      });
      if (response.data.success === true) {
      localStorage.setItem("token",response.data.token)  
      const decode=jwtDecode(response.data.token)  
      if(decode.role==="admin"){
        alert("admin registration successfulllll")
        navigate("/admin")
      }else{

        alert("Login successful");
        navigate("/Dashboard", {
          state: response.data.user
        });}
      }
    } catch (error) {
      alert(error.response.data.message || "Login failed");
      console.log(error.response?.data);
    }
  }
  return (
        
        <div >
            {/*<h6 className="text-blue-500">Prajan Pi</h6>
            <input type='email' required placeholder='enter your email' value={email} onChange={(e)=>{setEmail(e.target.value)}}/>
            <br></br>
            <input type='password' required placeholder='enter your password' value={pass} onChange={(e)=>{setPass(e.target.value)}}/>
            <br></br>
            <button type='button' className="text-green-500" onClick={()=>console.log(email,pass)}>Submit</button>
            <br></br>
            <button type='button' className="text-green-500" onClick={()=>print()}>Submit</button> 
            */}
            
        
    
        <form onSubmit={print}  className="flex flex-col gap-3 max-w-sm mx-auto mt-10 p-6 border border-stone-300 rounded-xl bg-amber-50 shadow-md">
          <h1 className="text-2xl font-bold text-brown-500 text-center">Login Page</h1>
            <input type='email' required placeholder='enter your email' name='email' onChange={handlechange}  className="border p-2 rounded-xl text-black"/>
            <br></br>
            <input type='password' required placeholder='enter your password' name='password' onChange={handlechange}  className="border p-2 rounded-xl text-black"/>
            <br></br>
            <button type='submit'className="bg-blue-500 text-brown p-2 rounded hover:bg-blue-600">Submit</button>
            <p className="text-center text-sm text-gray-700 mt-2">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/registers")}
                className="text-blue-600 font-semibold hover:underline"
              >
                Register
              </button>
            </p>
        </form>
      </div>
    )
}

export default App