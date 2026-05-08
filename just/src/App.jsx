import React, { useState } from "react";

const App = () => {
  const [name, setname] = useState("");
  const [pass, setpass] = useState("");
  // const [suname, setsuname] = useState("");
  // const [supass, setsupass] = useState();
  const [count, setcount] = useState(0);
  const [users, setusers] = useState([])
  // function show() {
  //   return (
  //     <div>
  //       <h2 onClick={() => setcount(count+1)}>User No:   <span className="text-red-600 text-2xl font-bold ">{count}</span></h2>
  //       <h1>Your name is:{suname}</h1>
  //       <h1>Your password is:{supass}</h1>

  //     </div>
  //   );
  // }

  const handel = (e) => {
    e.preventDefault();
     console.log(name , pass);
    const show = () => {
      id:{count};
      name:name;
      password:pass
    }
    setusers([...users , show])
    setname("");
    setpass("");
  };

  return (
    <div className=" ml-130">
      <form
        onSubmit={handel}
        className="outline-1 p-5 rounded-lg flex flex-col justify-center"
      >
        <input
          type="text"
          placeholder="enter your name here"
          value={name}
          onChange={(e) => setname(e.target.value)}
          className=" outline-1 rounded-lg"
        />{" "}
        <br />
        <input
          type="password"
          placeholder="enter your password"
          value={pass}
          onChange={(e) => setpass(e.target.value)}
          className="outline-1 rounded-lg"
        />{" "}
        <br />
        <button
          type="submit"
          className="flex justify-center align-middle  mt-3"
          onClick={() => setcount(count+1)}
        >
          Login
        </button>
      </form>

            <div className="outline p-5 rounded-lg w-80">

        <h1 className="text-2xl font-bold mb-3">
          Total Users: {users.length}
        </h1>

        {
          users.map((user) => (
            <div
              key={user.id}
              className="border p-3 rounded-lg mb-3"
            >
              <h2>User No:{}</h2>
              <h1>Name: {user.name}</h1>
              <h1>Password: {user.password}</h1>
            </div>
          ))
        }

      </div>
    </div>
  );
};

export default App;
