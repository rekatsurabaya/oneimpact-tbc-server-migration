import React, { Component } from "react";
import i18next from "i18next";
import { connect } from "react-redux";
import swal from "sweetalert";
import { withTranslation} from "react-i18next";
import { makeStyles } from "@material-ui/core/styles";
import WhatsappFunComp from "./WhatsappFunComp";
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
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import Fab from '@material-ui/core/Fab';
import ShareIcon from '@material-ui/icons/Share';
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

class NewGetInfoDetailedpage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      
    };

  }


  componentDidMount() {
   
  }




  render() {
   
    return (
      <div className="newgetinfodetailedpage">
        <Grid container spacing={2} className="gridcontainer">
          <div className="hometopheader w-100">
          <Grid container spacing={2} className="gridcontainer menuholder">
          <Grid item xs={1}>
            <ChevronLeftIcon></ChevronLeftIcon>
          </Grid>
          <Grid item xs={7} className="align-items-left">
          <p className="sectiontitleheading">Your Feed</p>
          </Grid>
          <Grid item xs={1}>
          <img className="stoptblogoimg" src={imgUrl.whatsappicon} />
          </Grid>
          <Grid item xs={3}>
            <p className="zero d-flex align-items-center share-icon"><ShareIcon></ShareIcon><span className="sharetext">Share</span></p>
          </Grid>
          </Grid>
        
          </div>
        </Grid>
        <div className="pagecontentholder">
      <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getstartedholder">
          
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={12}>
           <p className="zero"> <img className="cardcoverimg" src={imgUrl.womanmaskbig} /></p>
          </Grid>
          <Grid item xs={12} className="getinforightcolumn">
          <p className="getinfolisttitle">What is difference between active and latent TB infection</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={7} className="sourcedetailholder">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          <p className="postdesc">Early infection causes no symptoms as the body's immune system protects spread, and in many cases, it remains inactive - this stage is referred to as "Latent TB" . Early diagnosis and treatment is necessary to control the spread of the infection. Latent TB can develop into an Active TB.</p>
          </Grid>
         
          
          </Grid>
         
         
          
          </div>
        </Grid>
        <Grid container spacing={2} className="gridcontainer commentssection">
          <div className="w-100 getstartedholder pt-0px">
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
          <Grid item xs={12} className="pt-0px">
          <p className="commentstitle">Comments</p>
          </Grid>
          </Grid>
         
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder border-none">
          <Grid item xs={1}>
           <p className="zero"> <img className="" src={imgUrl.chat1} /></p>
          </Grid>
          <Grid item xs={11} className="getinforightcolumn">
          <p className="chatcommenttext">Information such as this should be shared widely...</p>
         
          
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-0px getinfolistholder border-none">
          <Grid item xs={1} className="pt-0px">
           <p className="zero"> <img className="" src={imgUrl.chat1} /></p>
          </Grid>
          <Grid item xs={11} className="getinforightcolumn pt-0px">
          <p className="chatcommenttext">Information such as this should be shared widely...</p>
         
          
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
          <Grid item xs={12} className=" mt-5px">
          <p className="zero">
            <button className="addcommentbtn">Add comment</button>
          </p>
          </Grid>
          </Grid>
         
          
          </div>
        </Grid>
        <Grid container spacing={2} className="gridcontainer recarticlesection">
          <div className="w-100 getstartedholder">
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px">
          <Grid item xs={12}>
          <p className="recarticletitle">Recommended articles</p>
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">A personal story of Khayr’s fighting with TB</p>
          <p className="postdesc">Kharyr, a resident of Kenya since last 25 years and earning his livelihood through...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
          </Grid>
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer getstartedsection mt-15px getinfolistholder border-none">
          <Grid item xs={4}>
           <p className="zero"> <img className="" src={imgUrl.womanmask} /></p>
          </Grid>
          <Grid item xs={8} className="getinforightcolumn">
          <p className="getinfolisttitle">A personal story of Khayr’s fighting with TB</p>
          <p className="postdesc">Kharyr, a resident of Kenya since last 25 years and earning his livelihood through...</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={4} className="tagdetailholder">
          <a className="sourcetext">Source: STP, WHO</a>
            <RemoveIcon></RemoveIcon>
          </Grid>
         
          <Grid item xs={8} className="sourcedetailholder">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={5} className="likesholder">
           
            <FavoriteBorderIcon></FavoriteBorderIcon>
            <a className="liketext">38 Likes</a>
          </Grid>
         
          <Grid item xs={7} className="likesholder">
          <ChatBubbleOutlineIcon></ChatBubbleOutlineIcon>
            <a className="liketext">15 Comments</a>
          </Grid>
          </Grid>
          </Grid>
          </Grid>
          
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
          <img className="stoptblogoimg" src={imgUrl.homeiconblack} />
          <a className="botmenulink ">Home</a>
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
          <img className="stoptblogoimg" src={imgUrl.moreiconorange} />
          <a className="botmenulink active">More</a>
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
const transSettings = withTranslation()(NewGetInfoDetailedpage);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
