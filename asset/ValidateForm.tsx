export const validateemail=(email:string)=>/^[A-Za-z0-9]+@[A-Za-z./-]+.[A-Za-z]{2,}$/.test(email)
export const validatepassword=(password:string)=> /^[A-Za-z0-9+./-]{8,}$/.test(password)
export const validatefullname=(name:string)=>/^[A-Za-z ]{3,}$/.test(name)
export const validatemobile=(mobile:string)=>/^[0-9]{10}$/.test(mobile)
export const skillsetvalidate=(skills:string[])=>skills.length>0
export const preferencevalidate=(preferences:string[])=>preferences.length>0