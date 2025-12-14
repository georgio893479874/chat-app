import { Avatar } from "@mui/material";
import { useEffect, useState, useRef } from "react";
import { supabase } from "../supabaseClient";
import { UserResponse } from "@supabase/supabase-js";
import { Link } from "react-router-dom";

const UserPage = () => {
  const [login, setLogin] = useState("");
  const [email, setEmail] = useState("");
  const [isUploadAva, setIsUploadAva] = useState(false);
  const [user, setUser] = useState<null | UserResponse>(null);
  const [avatar, setAvatar] = useState("");
  const [letter, setLetter] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
      supabase.auth.getUser().then((user) => {
        let id = user.data.user?.id;
        supabase.from('Users').select('avatar_url').eq('user_id', id).then((data) => {
          if (!data.data) return;
        
          let ava = data.data[0]?.avatar_url
    
          setAvatar(ava);
          setUser(user);
          setLogin(user.data.user?.user_metadata.login);
          setEmail(user.data.user?.email || 'email not found');
        })  
      })
  }, []);

  useEffect(() => {
    (async () => {
      if (isUploadAva) {
        let user = await supabase.auth.getUser();
        let id = user.data.user?.id;
        let data = await supabase.from('Users').select('avatar_url').eq('user_id', id);
        
        if (!data.data) return;
        
        let ava = data.data[0]?.avatar_url

        setAvatar(ava);
        setUser(user);
        setLogin(user.data.user?.user_metadata.login);
        setEmail(user.data.user?.email || 'email not found');
        setIsUploadAva(false);
      }
    })();
  }, [avatar, user]);

  async function sendPhoto() {
    if (ref.current && ref.current.files && ref.current.files.length > 0) {
      let file = ref.current.files[0];
      
      if (!user || !user.data.user) return;
  
      let id = user.data.user.id;
      let fileName = id;
  
      try {
        await supabase.storage.from('bucket2').upload(fileName, file);
        let { data: publicUrlData } = supabase.storage.from('bucket2').getPublicUrl(fileName);
        
        if (publicUrlData?.publicUrl) {
          let { data: updateData } = await supabase.from('Users').update({ avatar_url: publicUrlData.publicUrl }).eq('auth_id', id).select();
          if (updateData && updateData.length > 0) {
            setAvatar(updateData[0].avatar_url);
          }
        }
      } catch (error) {
        console.error(error);
      }
    }
  }
  

  function avatarPreview() {
    if (login.includes(" ")) {
        let firstLetter = login[0];
        let secondLetter = login[login.indexOf(' ') + 1];

        setLetter(firstLetter + secondLetter);
    } 
    else {
        let letter = login.slice(0, 1);

        setLetter(letter);
    }
  }
  
  useEffect(() => {
    avatarPreview();
  }, [])

  return (
    <>
      <h1 className="login-text">{login}</h1>
      <h3 className="email-text">{email}</h3>
      <Avatar style={{ width: "150px", height: "150px", fontSize: "60px"}} onClick={() => { ref.current && ref.current.click() }} src={avatar ? avatar: ""}>{letter}</Avatar>
      <input hidden ref={ref} type="file" />
      <button className="file-btn" onClick={sendPhoto} type="submit">Confirm</button>
      <Link to="/">/</Link>
    </>
  );
};

export default UserPage;