import axios, { AxiosInstance } from "axios"

const instance: AxiosInstance = axios.create({
    baseURL: "https://ce.judge0.com",
    headers: {
        "Content-Type": "application/json",
    },
})

export default instance







// import axios, { AxiosInstance } from "axios"

// console.log("JUDGE0 KEY:", import.meta.env.VITE_JUDGE0_API_KEY)

// const instance: AxiosInstance = axios.create({
//     baseURL: "https://judge0-ce.p.rapidapi.com",
//     headers: {
//         "Content-Type": "application/json",
//         "X-RapidAPI-Key": import.meta.env.VITE_JUDGE0_API_KEY,
//         "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
//     },
// })

// export default instance