import React, { lazy, Suspense, Component } from "react";
import { getLsData } from "../service/lsencryption";
const Knowledge = React.lazy(() => import("../components/Knowledge/Knowledge"));
// import Knowledge from '../components/Knowledge/Knowledge'
const home = React.lazy(() => import("../components/Homepage"));
// import home from '../components/Homepage';
const ChatContainer = React.lazy(() => import("../components/Chat/ChatContainer"));
// import ChatContainer from '../components/Chat/ChatContainer';
const Chat = React.lazy(() => import("../components/Chat/Chat"));
// import Chat from '../components/Chat/Chat';
const ChatWindow = React.lazy(() => import("../components/Chat/ChatWindow"));
// import ChatWindow from '../components/Chat/ChatWindow';
const ApplicantChatList = React.lazy(() => import("../components/Chat/ApplicantChatList"));
// import ApplicantChatList from '../components/Chat/ApplicantChatList';
// import Getaccess from '../components/Nearme/Getaccess';
const Getaccess = React.lazy(() => import("../components/Nearme/Access"));
// import Getaccess from '../components/Nearme/Access';
const NewKnowledge = React.lazy(() => import("../components/Knowledge/NewKnowledge"));
// import NewKnowledge from '../components/Knowledge/NewKnowledge';
const KnowledgeDetail = React.lazy(() => import("../components/Knowledge/KnowledgeDetail"));
// import KnowledgeDetail from '../components/Knowledge/KnowledgeDetail';
const KnowledgeDetailChild = React.lazy(() => import("../components/Knowledge/KnowledgeDetailChild"));
// import KnowledgeDetailChild from '../components/Knowledge/KnowledgeDetailChild';
const ChampionDetail = React.lazy(() => import("../components/Knowledge/ChampionDetail"));
// import ChampionDetail from '../components/Knowledge/ChampionDetail';
const Settings = React.lazy(() => import("../components/Settings/Settings"));
const Testpage = React.lazy(() => import("../components/Template/Testpage"));
// const BenfSlider = React.lazy(() => import("../components/Template/BenfSlider"));
// const NewRegpage = React.lazy(() => import("../components/Template/NewRegpage"));
// const NewLoginpage = React.lazy(() => import("../components/Template/NewLoginpage"));
const NewGetInfopage = React.lazy(() => import("../components/Template/NewGetInfopage"));
const NewGetInfoDetailedpage = React.lazy(() => import("../components/Template/NewGetInfoDetailedpage"));
const NewGetConnectedpage = React.lazy(() => import("../components/Template/NewGetConnectedpage"));
const Testpagesecond = React.lazy(() => import("../components/Template/Testpagesecond"));
const NewForumChatpage = React.lazy(() => import("../components/Template/NewForumChatpage"));
const NewUserChatpage = React.lazy(() => import("../components/Template/NewUserChatpage"));
const NewChatBotpage = React.lazy(() => import("../components/Template/NewChatBotpage"));
const NewGetAccesspage = React.lazy(() => import("../components/Template/NewGetAccesspage"));
const NewGetAccessSheetpage = React.lazy(() => import("../components/Template/NewGetAccessSheetpage"));
const NewGetInvolvedpage = React.lazy(() => import("../components/Template/NewGetInvolvedpage"));
const NewGetInvolvedInnerpage = React.lazy(() => import("../components/Template/NewGetInvolvedInnerpage"));
const NewGetInvolvedInnerpagesecond = React.lazy(() => import("../components/Template/NewGetInvolvedInnerpagesecond"));
const NewGetInvolvedInnerpagethird = React.lazy(() => import("../components/Template/NewGetInvolvedInnerpagethird"));
const NewSurveypage = React.lazy(() => import("../components/Template/NewSurveypage"));
const NewSurveyInnerpage = React.lazy(() => import("../components/Template/NewSurveyInnerpage"));
const NewSurveyInnerpagesecond = React.lazy(() => import("../components/Template/NewSurveyInnerpagesecond"));
const NewSurveyInnerpagethird = React.lazy(() => import("../components/Template/NewSurveyInnerpagethird"));
// import Settings from '../components/Settings/Settings';
const TermsAndConditions = React.lazy(() => import("../components/Tos/TermsAndConditions"));
// import TermsAndConditions from '../components/Tos/TermsAndConditions';
const UserProfile = React.lazy(() => import("../components/Settings/UserProfile"));
// import UserProfile from '../components/Settings/UserProfile';
const EmergencyContacts = React.lazy(() => import("../components/Settings/EmergencyContacts"));
// import EmergencyContacts from '../components/Settings/EmergencyContacts';
const UserLogin = React.lazy(() => import("../components/Settings/UserLogin"));
// import UserLogin from '../components/Settings/UserLogin';
const ResetPass = React.lazy(() => import("../components/Settings/ResetPass"));
// import ResetPass from '../components/Settings/ResetPass'
const Information = React.lazy(() => import("../components/Information/Information"));
// import Information from '../components/Information/Information';
const InformationDetails = React.lazy(() => import("../components/Information/Information"));
// import InformationDetails from '../components/Information/Information';
const ResetPin = React.lazy(() => import("../components/Settings/ResetPin"));
// import ResetPin from '../components/Settings/ResetPin';
const LoginPin = React.lazy(() => import("../components/Settings/LoginPin"));
// import LoginPin from '../components/Settings/LoginPin';
const GroupChatList = React.lazy(() => import("../components/Chat/GroupChatList"));
// import GroupChatList from '../components/Chat/GroupChatList';
const KnowYourRights = React.lazy(() => import("../components/KnowYourRights/KnowYourRights"));
// import KnowYourRights from '../components/KnowYourRights/KnowYourRights';
const KnowYourRightsDetail = React.lazy(() => import("../components/KnowYourRights/KnowYourRightsDetail"));
// import KnowYourRightsDetail from '../components/KnowYourRights/KnowYourRightsDetail';
const Services = React.lazy(() => import("../components/Services/Services"));
// import Services from '../components/Services/Services';
const ServicesChatWindow = React.lazy(() => import("../components/Services/ServicesChatWindow"));
// import ServicesChatWindow from '../components/Services/ServicesChatWindow';
const Survey = React.lazy(() => import("../components/Survey/Survey"));
// import Survey from '../components/Survey/Survey';
const ServiceForm = React.lazy(() => import("../components/Services/ServiceForm"));
// import ServiceForm from '../components/Services/ServiceForm';
const SurveyForm = React.lazy(() => import("../components/Survey/SurveyForm"));
// import SurveyForm from '../components/Survey/SurveyForm';
const SurveyCasePreview = React.lazy(() => import("../components/Survey/SurveyCasePreview"));
// import SurveyCasePreview from '../components/Survey/SurveyCasePreview';
const ServicesCasePreview = React.lazy(() => import("../components/Services/ServicesCasePreview"));
// import ServicesCasePreview from '../components/Services/ServicesCasePreview';
// import Fox from '../components/Fox/Fox';
// import Box from '../components/Box/Box';
const CalendarPage = React.lazy(() => import("../components/Calendar/CalendarPage"));

// import CalendarView from '../components/Calendar/CalendarView';
// import CalendarPage from '../components/Calendar/CalendarPage';
const My404Component = React.lazy(() => import("../components/Layout/My404Component"));
// import My404Component from '../components/Layout/My404Component';
const Mapfilterview = React.lazy(() => import("../components/Nearme/maplistviewpagen.js"));
// import Mapfilterview from '../components/Nearme/maplistviewpagen.js';
const Notification = React.lazy(() => import("../components/Notifications/Notifications.js"));
// import Notification from '../components/Notifications/Notifications.js';
const PatientSearch = React.lazy(() => import("../components/PatientSearch/PatientSearch"));
// import PatientSearch from '../components/PatientSearch/PatientSearch';
const PatientMenuScreen = React.lazy(() => import("../components/PatientMenuScreen/PatientMenuScreen"));
// import PatientMenuScreen from '../components/PatientMenuScreen/PatientMenuScreen';
const PatientServiceList = React.lazy(() => import("../components/PatientServiceList/PatientServiceList"));
// import PatientServiceList from '../components/PatientServiceList/PatientServiceList';
const PatientReportList = React.lazy(() => import("../components/PatientReportList/PatientReportList"));
// import PatientReportList from '../components/PatientReportList/PatientReportList';
const PatientRegistration = React.lazy(() => import("../components/PatientRegistration/PatientRegistration"));
// import PatientRegistration from '../components/PatientRegistration/PatientRegistration';
const PatientExistSearch = React.lazy(() => import("../components/PatientSearch/PatientExistSearch"));
const MainCMS = React.lazy(() => import("../components/CMS/Maincms"))
const Contentprev = React.lazy(() => import("../components/CMS/Contentprev"))

const PatientSurveyList = React.lazy(()=>import("../components/PatientSurveyList/PatientSurveyList"))
const PatientSurveyMenuScreen = React.lazy(()=>import("../components/PatientSurveyMenuScreen/PatientSurveyMenuScreen"))
const PatientSurveyReportList = React.lazy(()=>import("../components/PatientSurveyReportList/PatientSurveyReportList"))
// import PatientExistSearch from '../components/PatientSearch/PatientExistSearch';

const UserList = React.lazy(() => import("../components/inbox/userlist"));
const Inbox = React.lazy(() => import("../components/inbox/inbox"));
const InboxItem = React.lazy(() => import("../components/inbox/inboxItem"));
const InboxAdminChat = React.lazy(() => import("../components/inbox/InboxAdminChat"));

const LaporInformation = React.lazy(() => import('./../components/gettingStarting/laporInformation'))

// Some folks find value in a centralized route config.
// A route config is just data. React is great at mapping
// data into components, and <Route> is a component.

// Our route config is just an array of logical "routes"
// with `path` and `component` props, ordered the same
// way you'd do inside a `<Switch>`.
const routes = [
    {
        path: "/layout/getknowledgeable",
        name: "Get Knowledge",
        component: NewKnowledge
    },
    {
        path: "/layout/newgetknowledgeable",
        name: "NewKnowledge",
        component: NewKnowledge
    },
    {
        path: "/layout/gkchild",
        name: "GetKnowledgeChild ",
        component: NewKnowledge
    },
    {
        path: "/layout/getknowledgeableDetail",
        name: "Knowledge Detail",
        component: KnowledgeDetail
    },
    {
      path: "/layout/Knowledgechild/:id",
      name: "Knowledge child",
      component: KnowledgeDetailChild
    },
    {
        path: "/layout/championdetail",
        name: "Champion Detail",
        component: ChampionDetail
    },
    {
        path: "/layout/knowyourrights",
        name: "KnowYourRights",
        component: KnowYourRights
    },
    {
        path: "/layout/kyrchild",
        name: "KnowYourRightsChild",
        component: KnowYourRights
    },
    {
        path: "/layout/getknowyourrightsdetail",
        name: "Know Your Detail",
        component: KnowYourRightsDetail
    },
    {
        path: "/layout/home",
        name: "Home",
        component: home
    },
    getLsData('templateID') == 2 ? (
    {
        path: "/layout/information",
        name: "Get Information",
        component: Information
    }) : (
        {
            path:"/layout/information",
            name:"maincms",
            component:MainCMS
        }
    ),
    {
        path:"/layout/infochild/:id",
        name:"maincms",
        component:Contentprev
    },
    {
        path: "/layout/informationdetails",
        name: "Information Detail",
        component: InformationDetails
    },
    {
        path: "/layout/getknowledgeable",
        name: "Get Information",
        component: NewKnowledge
    },
    {
        path: "/layout/getconnected",
        name: "Get Connected",
        component: ChatContainer
    },
    {
        path: "/layout/peerchat",
        name: "Chat List",
        component: NewGetConnectedpage
    },
    {
        path: "/layout/chatwindow",
        name: "Chat",
        component: ChatWindow
    },
    {
        path: "/layout/switch-to-peer",
        name: "Chat",
        component: ChatWindow
    },
    {
        path: "/layout/groupchat",
        name: "Group List",
        component: GroupChatList
    },
    {
        path: "/layout/nearme",
        name: "Get Access",
        component: Getaccess
    },
    // {
    //     path: "/layout/services",
    //     name: "Services",
    //     nickname: 'services',
    //     component: Services
    // },
    {
        path: "/layout/services",
        name: "Services",
        nickname: 'services',
        component: NewGetInvolvedpage
    },
    {
        path: "/layout/services",
        name: "PatientSearch",
        nickname: 'services',
        component: PatientSearch
    },
    {
        path: "/layout/patientmenuscreen",
        name: "PatientMenuScreen",
        component: PatientMenuScreen
    },
    {
        path: "/layout/patientservicelist",
        name: "PatientServiceList",
        component: PatientServiceList
    },
    {
        path: "/layout/patientreportlist",
        name: "PatientReportList",
        component: PatientReportList
    },
    {
        path: "/layout/patientregistration",
        name: "PatientRegistration",
        component: PatientRegistration
    },
    {
        path: "/layout/patientexistsearch",
        name: "PatientExistSearch",
        component: PatientExistSearch
    },
    {
        path: "/layout/patientsurveymenuscreen",
        name: "PatientSurveyMenuScreen",
        component: PatientSurveyMenuScreen
    },
    {
        path: "/layout/patientsurveylist",
        name: "PatientSurveyList",
        component: PatientSurveyList
    },
    {
        path: "/layout/patientsurveyreportlist",
        name: "PatientSurveyReportList",
        component: PatientSurveyReportList
    },
    {
        path: "/layout/ServicesChatWindow",
        name: "ServicesChatWindow",
        component: ServicesChatWindow
    },
    {
        path: "/layout/ServiceForm",
        name: "ServiceForm",
        component: ServiceForm
    },
    {
        path: "/layout/Survey",
        name: "Survey",
        component: NewSurveypage
    },
    {
        path: "/layout/SurveyForm",
        name: "SurveyForm",
        component: SurveyForm
    },
    {
        path: "/layout/SurveyCasePreview",
        name: "SurveyCasePreview",
        component: SurveyCasePreview
    },
    {
        path: "/layout/ServicesCasePreview",
        name: "ServicesCasePreview",
        component: ServicesCasePreview
    },
    {
        path: "/layout/Settings",
        name: "Settings",
        component: Settings
    },
    // {
    //     path: "/layout/NewLoginpage",
    //     name: "NewLoginpage",
    //     component: NewLoginpage
    // },
    // {
    //     path: "/layout/BenfSlider",
    //     name: "BenfSlider",
    //     component: BenfSlider
    // },
    // {
    //     path: "/layout/NewRegpage",
    //     name: "NewRegpage",
    //     component: NewRegpage
    // },
    {
        path: "/layout/Testpage",
        name: "Testpage",
        component: Testpage
    },
    {
        path: "/layout/Testpagesecond",
        name: "Testpagesecond",
        component: Testpagesecond
    },
    {
        path: "/layout/NewGetInfopage",
        name: "NewGetInfopage",
        component: NewGetInfopage
    },
    {
        path: "/layout/NewGetInfoDetailedpage",
        name: "NewGetInfoDetailedpage",
        component: NewGetInfoDetailedpage
    },
    {
        path: "/layout/NewGetConnectedpage",
        name: "NewGetConnectedpage",
        component: NewGetConnectedpage
    },
    {
        path: "/layout/NewForumChatpage",
        name: "NewForumChatpage",
        component: NewForumChatpage
    },
    {
        path: "/layout/NewUserChatpage",
        name: "NewUserChatpage",
        component: NewUserChatpage
    },
    {
        path: "/layout/NewChatBotpage",
        name: "NewChatBotpage",
        component: NewChatBotpage
    },
    {
        path: "/layout/NewGetAccesspage",
        name: "NewGetAccesspage",
        component: NewGetAccesspage
    },
    {
        path: "/layout/NewGetAccessSheetpage",
        name: "NewGetAccessSheetpage",
        component: NewGetAccessSheetpage
    },
    {
        path: "/layout/NewGetInvolvedpage",
        name: "NewGetInvolvedpage",
        component: NewGetInvolvedpage
    },
    {
        path: "/layout/NewGetInvolvedInnerpage",
        name: "NewGetInvolvedInnerpage",
        component: NewGetInvolvedInnerpage
    },
    {
        path: "/layout/NewGetInvolvedInnerpagesecond",
        name: "NewGetInvolvedInnerpagesecond",
        component: NewGetInvolvedInnerpagesecond
    },
    {
        path: "/layout/NewGetInvolvedInnerpagethird",
        name: "NewGetInvolvedInnerpagethird",
        component: NewGetInvolvedInnerpagethird
    },
    {
        path: "/layout/NewSurveypage",
        name: "NewSurveypage",
        component: NewSurveypage
    },
    {
        path: "/layout/NewSurveyInnerpage",
        name: "NewSurveyInnerpage",
        component: NewSurveyInnerpage
    },
    {
        path: "/layout/NewSurveyInnerpagesecond",
        name: "NewSurveyInnerpagesecond",
        component: NewSurveyInnerpagesecond
    },
    {
        path: "/layout/NewSurveyInnerpagethird",
        name: "NewSurveyInnerpagethird",
        component: NewSurveyInnerpagethird
    },
    {
        path: "/layout/tos",
        name: "Tos",
        component: TermsAndConditions
    },
    {
        path: "/layout/UserProfile",
        name: "UserProfile",
        component: UserProfile
    },
    {
        path:"/layout/ResetPass",
        name:"ResetPass",
        component:ResetPass
    },
    {
        path: "/layout/resetPin",
        name: "resetPin",
        component: ResetPin
    },
    {
        path: "/layout/loginPin",
        name: "loginPin",
        component: LoginPin
    },
    {
        path: "/layout/EmergencyContacts",
        name: "EmergencyContacts",
        component: EmergencyContacts
    },
    // {
    //     path: "/layout/fox",
    //     name: "Fox",
    //     component: Fox
    // },
    // {
    //     path: "/layout/box",
    //     name: "Box",
    //     component: Box
    // },
    {
        path: "/layout/userlogin",
        name: "userlogin",
        component: UserLogin
    },
    // {
    //     path: "/layout/CalendarView",
    //     name: "CalendarView",
    //     component: CalendarView
    // },
    {
        path: "/layout/CalendarView",
        name: "CalendarPage",
        component: CalendarPage
    },
     {
        path: "/layout/Mapfilterview",
        name: "Mapfilterview",
        component: Mapfilterview
    },
    {
        path: "/layout/Notifications",
        name: "Notification",
        component: Notification
    }, 
    {
        path: "/layout/inbox",
        name: "Inbox",
        component: Inbox
    },
    {
        path: "/layout/inboxitem",
        name: "InboxItem",
        component: InboxItem
    },
    {
        path: "/layout/InboxAdminChat",
        name: "InboxAdminChat",
        component: InboxAdminChat
    },
    {
        path: "*",
        name: "My404Component",
        component: My404Component
    },
    
    {
        default: '/layout',
        component: home
    },
    {
        path:"/src/components/gettingStarting/laporInformation.js",
        name: "LaporInformation",
        component: LaporInformation
    }
];


export default routes;