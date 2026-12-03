import { useEffect } from "react";
import Api from "../../components/api";
import { useState } from "react";

function Admindashboard() {
    const[userdata,setUserdata]=useState([]);
    useEffect(()=>{  
               
            const getdata=async()=>{
                 try{ 
                    const token=localStorage.getItem("token")    
            const response=await Api.get("/api/user/getUsers",{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });
            console.log(response.data);
                if(response.data.success===true){
                    setUserdata(response.data.data)
                    console.log(response.data.message)
                }else{
                    console.log(response.data.message)
                }
              
            }
            catch(error){
                console.log(error.response.data.message)
            }}
             getdata();
        }
            ,[])
    return (   <div>
            <h1>AdminDashboard</h1>
            <table>
                <thead><tr>
                    <th>S.No</th>
                    <th>user id</th>
                    <th>name</th>
                    <th>email</th>
                    <th>age</th></tr>
                </thead>
                <tbody>
                    {userdata.map((user, index)=>(
                        <tr key={user._id}>
                            <td>{index+1}</td>
                            <td>{user._id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.age}</td>
                            <td>{}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div> );
}

export default Admindashboard;