import React, { Component } from "react";
import i18next from "i18next";
import { connect } from "react-redux";
import swal from "sweetalert";
import { withTranslation} from "react-i18next";
import { makeStyles } from "@material-ui/core/styles";
import Grid from '@material-ui/core/Grid';
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import ListItemText from "@material-ui/core/ListItemText";
import Button from "@material-ui/core/Button";
import Dialog from "@material-ui/core/Dialog";
import DialogActions from "@material-ui/core/DialogActions";
import DialogContent from "@material-ui/core/DialogContent";
import DialogContentText from "@material-ui/core/DialogContentText";
import { withRouter } from "react-router-dom";
import ThemeSwitcher from "../ThemeSwitcher";
import Services from "../../api/api";
import OffileDb from '../../config/pouchDB';
import imgUrl from '../../assets/images/imageUrl';
import Collapse from '@material-ui/core/Collapse';
import ExpandLess from '@material-ui/icons/ExpandLess';
import ExpandMore from '@material-ui/icons/ExpandMore';
import FormControl from "@material-ui/core/FormControl";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import InfoIcon from '@material-ui/icons/Info';
import { setLangID, setSelectedComponentObject } from "../../redux/actions/appActions";
import { createStore } from 'redux';
import reducer from '../../redux/reducers/appReducer';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import { logError} from "../../helpers/auth";
import moment from 'moment';
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import MenuIcon from '@material-ui/icons/Menu';
import NotificationsNoneIcon from '@material-ui/icons/NotificationsNone';
import HelpOutlineIcon from '@material-ui/icons/HelpOutline';
import SearchIcon from '@material-ui/icons/Search';
import MicIcon from '@material-ui/icons/Mic';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import RemoveIcon from '@material-ui/icons/Remove';
import FavoriteBorderIcon from '@material-ui/icons/FavoriteBorder';
import ChatBubbleOutlineIcon from '@material-ui/icons/ChatBubbleOutline';
import FiberManualRecordIcon from '@material-ui/icons/FiberManualRecord';
import HomeIcon from '@material-ui/icons/Home';
import ChatBubbleOutlineOutlinedIcon from '@material-ui/icons/ChatBubbleOutlineOutlined';
import RoomOutlinedIcon from '@material-ui/icons/RoomOutlined';
import Fab from '@material-ui/core/Fab';
import Leftmenu from './leftmenu.js';
import WhatsappFunComp from "./WhatsappFunComp";
const store = createStore(reducer);

const useStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: theme.palette.background.paper,
  },
  nested: {
    paddingLeft: theme.spacing(4),
  },
}));

class Testpagesecond extends Component {
  constructor(props) {
    super(props);

    this.state = {
      
    };

  }


  componentDidMount() {
   
  }




  render() {
   
    return (
      <div className="newhomepage">
        <Grid container spacing={2} className="gridcontainer">
          <div className="hometopheader w-100">
          <Grid container spacing={2} className="gridcontainer menuholder">
          <Grid item xs={2}>
            <MenuIcon></MenuIcon>
          </Grid>
          <Grid item xs={7}>
          <img className="stoptblogoimg" src={imgUrl.logo} />
          </Grid>
          <Grid item xs={1}>
            <NotificationsNoneIcon></NotificationsNoneIcon>
          </Grid>
          <Grid item xs={2}>
            <HelpOutlineIcon></HelpOutlineIcon>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer menuholder searchbardiv">
          <Grid item xs={2}>
            <SearchIcon></SearchIcon>
          </Grid>
          <Grid item xs={8}>
          <p>Search anything here</p>
          </Grid>
         
          <Grid item xs={2}>
            <MicIcon></MicIcon>
          </Grid>
          </Grid>
          </div>
        </Grid>
        <div className="pagecontentholder">
      <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getstartedholder">
          <Grid container spacing={2} className="gridcontainer getstartedsection">
          <Grid item xs={8}>
            <p className="sectiontitlehome">Get Information</p>
          </Grid>
          <Grid item xs={4}>
          <p className="viewalltext">View all <ChevronRightIcon></ChevronRightIcon></p>
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
            <a className="taglink">FAQs</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder">
            <a className="sourcetext">Source: STP, WHO</a>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={8} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
            <a className="taglink">FAQs</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder">
            <a className="sourcetext">Source: STP, WHO</a>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={8} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder border-none">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">What is the difference between latent TB infection and active...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
            <a className="taglink">FAQs</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder">
            <a className="sourcetext">Source: STP, WHO</a>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={8} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
         
          
          </Grid>
          
          </div>
        </Grid>
        <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getconnectedholder">
          <Grid container spacing={2} className="gridcontainer getconnectedsection">
          <Grid item xs={8} className="pl-0px">
            <p className="sectiontitlehome">Get Connected</p>
          </Grid>
          <Grid item xs={4} className="pr-0px">
          <p className="viewalltext">View all <ChevronRightIcon></ChevronRightIcon></p>
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getconnectedsection mt-15px getconnectedlistholder">
          <Grid item xs={9}>
          <p class="getinfolisttitle">Human Rights Discussion</p>
          <p className="zero onlinepeople">
            <a>
              <FiberManualRecordIcon></FiberManualRecordIcon> 117 People
            </a>
          </p>
          </Grid>
          <Grid item xs={3} className="getconnectedrightcolumn">
          <a className="joinlink">Join</a>
          
         
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getconnectedsection mt-15px getconnectedlistholder">
          <Grid item xs={9}>
          <p class="getinfolisttitle">Human Rights Discussion</p>
          <p className="zero onlinepeople">
            <a>
              <FiberManualRecordIcon></FiberManualRecordIcon> 117 People
            </a>
          </p>
          </Grid>
          <Grid item xs={3} className="getconnectedrightcolumn">
          <a className="joinlink">Join</a>
          
         
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getconnectedsection mt-15px getconnectedlistholder">
          <Grid item xs={9}>
          <p class="getinfolisttitle">Human Rights Discussion</p>
          <p className="zero onlinepeople">
            <a>
              <FiberManualRecordIcon></FiberManualRecordIcon> 117 People
            </a>
          </p>
          </Grid>
          <Grid item xs={3} className="getconnectedrightcolumn">
          <a className="joinlink">Join</a>
          
         
          </Grid>
         
          
          </Grid>
        
          
          
          </div>
        </Grid>
        <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getstartedholder">
          <Grid container spacing={2} className="gridcontainer getaccesssection">
          <Grid item xs={8}>
            <p className="sectiontitlehome"> Get Access</p>
          </Grid>
          <Grid item xs={4} className="hide">
          <p className="viewalltext">View all <ChevronRightIcon></ChevronRightIcon></p>
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getaccesssection">
          <Grid item xs={12}>
            <div className="accesstaglinkholder">
              <a className="getaccesslinktag">Hospital</a>
              <a className="getaccesslinktag">Test laboratories</a>
              <a className="getaccesslinktag">Peer Support Groups</a>
              <a className="getaccesslinktag">Social welfare services</a>
              <a className="getaccesslinktag">TB DOTS Center</a>
              <a className="getaccesslinktag">National Stop TB Platform</a>
            </div>
          </Grid>
         
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getaccesssection mt-15px ">
          <Grid item xs={12}>
           <p className="zero mapholder"> Map</p>
          </Grid>
         
         
          
          </Grid>
         
        
          
          </div>
        </Grid>
        <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getinvolvedholder">
          <Grid container spacing={2} className="gridcontainer getinvolvedsection">
          <Grid item xs={8} className="pl-0px">
            <p className="sectiontitlehome">Get Involved</p>
          </Grid>
          <Grid item xs={4} className="pr-0px hide">
          <p className="viewalltext">View all <ChevronRightIcon></ChevronRightIcon></p>
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getinvolvedsection mt-15px getinvolvedlistholder">
          <Grid item xs={2}>
         
          <p className="zero onlinepeople">
            <a>
            <img className="stoptblogoimg" src={imgUrl.issueicon} />
            </a>
          </p>
          </Grid>
          <Grid item xs={10} className="getinvolvedrightcolumn">
         
          <p class="getinfolisttitle">Report an issue & get it touch</p>
          <a class="liketext">Would you like to report any issues you faced before or during your or your loved ones TB treatment?</a>
         
          </Grid>
          <Grid item xs={12} className="getinvolvedrightcolumn mt-10px">
            <p className="getinvlinkholder">
          <a className="joinlink">Report an issue</a>
          </p>
         
          </Grid>
         
          
          </Grid>

          <Grid container spacing={2} className="gridcontainer getinvolvedsection mt-15px getinvolvedlistholder">
          <Grid item xs={2}>
         
          <p className="zero onlinepeople">
            <a>
            <img className="stoptblogoimg" src={imgUrl.surveyicon} />
            </a>
          </p>
          </Grid>
          <Grid item xs={10} className="getinvolvedrightcolumn">
         
          <p class="getinfolisttitle">Participate & share your thoughts</p>
          <a class="liketext">Would you like to share your thoughts on anything? We have built surveys you can take to help us!</a>
         
          </Grid>
          <Grid item xs={12} className="getinvolvedrightcolumn mt-10px">
            <p className="getinvlinkholder">
          <a className="joinlink">Take a survey</a>
          </p>
         
          </Grid>
         
          
          </Grid>
        
       
        
          
          
          </div>
        </Grid>
        {/* <Fab color="" aria-label="add" className="botfabbtn">
        <img className="stoptblogoimg" src={imgUrl.boticon} />
      </Fab> */}
        <WhatsappFunComp></WhatsappFunComp>
        </div>
        <div className="bottommenudiv">
        <Grid container spacing={2} className="gridcontainer">
          <div className=" w-100">
          <Grid container spacing={2} className="gridcontainer menuholder">
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.homeorange} />
          <a className="botmenulink active">Home</a>
          </Grid>
         
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.chaticon} />
          <a className="botmenulink">Chats</a>
          </Grid>
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.mapicon} />
          <a className="botmenulink">Access</a>
          </Grid>
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.reporticon} />
          <a className="botmenulink">Report</a>
          </Grid>
          <Grid item xs>
          <img className="stoptblogoimg" src={imgUrl.moreicon} />
          <a className="botmenulink">More</a>
          </Grid>
          <Grid item xs>
         <Leftmenu></Leftmenu>
         
          </Grid>
          </Grid>
         
          </div>
        </Grid>
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: {},
  };
};

// const ThemeKnowYourRights = withTheme(KnowYourRights);
// const FinalThemeKnowYourRights = withStyles(useStyles)(ThemeKnowYourRights);
const transSettings = withTranslation()(Testpagesecond);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
