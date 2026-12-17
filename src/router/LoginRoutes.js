import React, { lazy, Suspense, Component } from "react";
const Getstarted1 = React.lazy(() => import("../components/gettingStarting/Getstarted"));
// import Getstarted1 from '../components/gettingStarting/Getstarted';
const tos1 = React.lazy(() => import("../components/gettingStarting/Termspage"));
// import tos1 from '../components/gettingStarting/Termspage';
const Layout = React.lazy(() => import("../components/Layout/Layout"));
// import Layout from '../components/Layout/Layout';
const Onboarding1 = React.lazy(() => import("../components/gettingStarting/Onboarding"));
// import Onboarding1 from '../components/gettingStarting/Onboarding';
const CommunityList = React.lazy(() => import("../components/gettingStarting/CommunityList"));
const BenfSlider = React.lazy(() => import("../components/Template/BenfSlider"));
const NewRegpage = React.lazy(() => import("../components/Template/NewRegpage"));
const NewLoginpage = React.lazy(() => import("../components/Template/NewLoginpage"));
// import CommunityList from '../components/gettingStarting/CommunityList';
const Welcomemsgpage1 = React.lazy(() => import("../components/gettingStarting/Welcomemsgpage"));
// import Welcomemsgpage1 from '../components/gettingStarting/Welcomemsgpage';
const Onboardingslider = React.lazy(() => import("../components/gettingStarting/Onboardingslider"));
// import Onboardingslider from '../components/gettingStarting/Onboardingslider';
const OnboardingRegVertical = React.lazy(() => import("../components/gettingStarting/OnboardingRegVertical"));
// import OnboardingRegVertical from '../components/gettingStarting/OnboardingRegVertical';
const Thankspage1 = React.lazy(() => import("../components/gettingStarting/Thankspage"));
// import Thankspage1 from '../components/gettingStarting/Thankspage';
const customswipeslide = React.lazy(() => import("../components/gettingStarting/customswipeslide"));
// import customswipeslide from '../components/gettingStarting/customswipeslide';
const UserLogin = React.lazy(() => import("../components/gettingStarting/UserLogin"));

const UserForgotPassword = React.lazy(() => import("../components/gettingStarting/UserForgotPassword"));

const VerifyOtp = React.lazy(() => import("../components/gettingStarting/VerifyOtp"));

const SendOtp = React.lazy(() => import("../components/gettingStarting/SendOtp"));

const ResetPassword = React.lazy(() => import("../components/gettingStarting/ResetPassword"));


//LaporTBC routes
const LaporInformation = React.lazy(() => import('./../components/gettingStarting/laporInformation'))
const LaporLeafletToss = React.lazy(() => import('../components/gettingStarting/laporLeafletToss'))
const LaporBuku = React.lazy(() => import('../components/gettingStarting/laporBuku.js'))
const LaporDaftar = React.lazy(() => import('../components/gettingStarting/laporDaftar.js'))
const LaporHotline = React.lazy(() => import('../components/gettingStarting/laporHotline.js'))
const LaporParalegal = React.lazy(() => import('../components/gettingStarting/laporParalegal.js'))
const LaporPendaftaran = React.lazy(() => import('../components/gettingStarting/laporPendaftaran.js'))

const UserProfile = React.lazy(() => import("../components/Settings/UserProfile"));



// import UserLogin from '../components/gettingStarting/UserLogin';
// import Fox from '../components/Fox/Fox';
// import Layout2 from '../components/Template2/Layout/Layout';
// import template2 from '../components/Template2/gettingStarting/Onboarding';
// import Templat2Thankspage1 from '../components/Template2/gettingStarting/Thankspage';
// import Templat2Tos from '../components/Template2/gettingStarting/Termspage';

// Some folks find value in a centralized route config.
// A route config is just data. React is great at mapping
// data into components, and <Route> is a component.

// Our route config is just an array of logical "routes"
// with `path` and `component` props, ordered the same
// way you'd do inside a `<Switch>`.
const routes = [
    {
        path: "/CommunityList",
        name: "CommunityList",
        component: CommunityList
    },
    {
        path: "/Onboarding",
        name: "Onboarding",
        component: Onboarding1
    },
    {
        path: "/NewLoginpage",
        name: "NewLoginpage",
        component: NewLoginpage
    },
    {
        path: "/BenfSlider",
        name: "BenfSlider",
        component: BenfSlider
    },
    {
        path: "/NewRegpage",
        name: "NewRegpage",
        component: NewRegpage
    },
    {
        path: "/Welcomemsgpage1",
        name: "Welcomemsgpage1",
        component: Welcomemsgpage1
    },
    {
        path: "/Onboardingslider",
        name: "Onboardingslider",
        component: Onboardingslider
    },
    {
        path: "/OnboardingRegVertical",
        name: "OnboardingRegVertical",
        component: OnboardingRegVertical
    },
    {
        path: "/Thankspage1",
        name: "Thankspage1",
        component: Thankspage1
    },
    {
        path: "/Getstarted",
        name: "Getstarted",
        component: Getstarted1
    },
    {
        path: "/tos1",
        name: "tos1",
        component: tos1
    },
    // {
    //     path: "/tos",
    //     name: "tos",
    //     component: tos
    // },
    {
        path: "/Layout",
        name: "Layout",
        component: Layout
    },
    // {
    //     path: "/template2",
    //     name: "template2",
    //     component: template2
    // },
    // {
    //     path: "/Layout2",
    //     name: "Layout2",
    //     component: Layout2
    // },
    // {
    //     path: "/Templat2Thankspage1",
    //     name: "Templat2Thankspage1",
    //     component: Templat2Thankspage1
    // },
    // {
    //     path: "/Templat2Tos",
    //     name: "Templat2Tos",
    //     component: Templat2Tos
    // },
    {
        path: "/customswipeslide",
        name: "customswipeslide",
        component: customswipeslide
    },
    
    // {
    //     path: "/fox",
    //     name: "Fox",
    //     component: Fox
    // },
    {
        path: "/Userlogin",
        name: "Userlogin",
        component: UserLogin
    },
    {
        path:"/laporInformation",
        name: "LaporInformation",
        component: LaporInformation
    },
    {
        path:"/laporLeafletToss",
        name: "LaporLeafletToss",
        component: LaporLeafletToss
    },
    {
        path:"/laporBuku",
        name: "LaporBuku",
        component: LaporBuku
    },
    {
        path:"/laporDaftar",
        name: "LaporDaftar",
        component: LaporDaftar
    },
    {
        path:"/laporHotline",
        name: "LaporHotline",
        component: LaporHotline
    },
    {
        path:"/laporParalegal",
        name: "LaporParalegal",
        component: LaporParalegal
    },
    {
        path:"/laporPendaftaran",
        name: "LaporPendaftaran",
        component: LaporPendaftaran
    },
    {
        path: "/layout/UserProfile",
        name: "UserProfile",
        component: UserProfile
    },
    {
        path: "/UserForgotPassword",
        name: "UserForgotPassword",
        component: UserForgotPassword
    },
    {
        path: "/VerifyOtp",
        name: "VerifyOtp",
        component: VerifyOtp
    },
    {
        path: "/SendOtp",
        name: "SendOtp",
        component: SendOtp
    },
    {
        path: "/ResetPassword",
        name: "ResetPassword",
        component: ResetPassword
    },
    {
        default: '/',
        component: CommunityList
    },

];

export default routes;