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
import TextField from '@material-ui/core/TextField';

import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import Chatpopup from "./chatpopup.js";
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

class NewForumChatpage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      
    };

  }


  componentDidMount() {
   
  }




  render() {
   
    return (
      <div className="newforumchatpage">
        <Grid container spacing={2} className="gridcontainer">
          <div className="hometopheader w-100">
          <Grid container spacing={2} className="gridcontainer menuholder">
          <Grid item xs={1}>
            <ChevronLeftIcon></ChevronLeftIcon>
          </Grid>
          <Grid item xs={10} className="align-items-start">
         <p className="sectiontitleheading orangemenuname"><img className="" src={imgUrl.rightsorange} /> Human Rights Group</p>
          </Grid>
          <Grid item xs={1}>
           
            <Chatpopup></Chatpopup>
          </Grid>
         
          </Grid>
         
          </div>
        </Grid>
        <div className="pagecontentholder">
      <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getstartedholder">
            <div className="singlechatmsgholder received">
          <Grid container spacing={2} className="gridcontainer chatmsgholdermaindiv">
          <Grid item xs={3} className="">
          <img className="" src={imgUrl.peer1} />
            </Grid>
            <Grid item xs={9} className="chatdetail">
          <p className="chatlabel">Catherine</p>
          <p  className="chattext">Good Morning everyone!
Hope you all are good</p>
            </Grid>
            </Grid>
            </div>
            <div className="singlechatmsgholder sent">
          <Grid container spacing={2} className="gridcontainer chatmsgholdermaindiv">
          <Grid item xs={3} className="">
         
            </Grid>
            <Grid item xs={9} className="chatdetail">
          <p className="chatlabel">Catherine</p>
          <p  className="chattext">Good Morning everyone!
Hope you all are good</p>
            </Grid>
            </Grid>
            </div>
            <div className="singlechatmsgholder received">
          <Grid container spacing={2} className="gridcontainer chatmsgholdermaindiv">
          <Grid item xs={3} className="">
          <img className="" src={imgUrl.peer1} />
            </Grid>
            <Grid item xs={9} className="chatdetail">
          <p className="chatlabel">Catherine</p>
          <p  className="chattext">Good Morning everyone!
Hope you all are good</p>
            </Grid>
            </Grid>
            </div>
            <div className="chatdateholder">
              <p className="chatmsgdate">June 7, 2022</p>
            </div>
            <div className="singlechatmsgholder sent">
          <Grid container spacing={2} className="gridcontainer chatmsgholdermaindiv">
          <Grid item xs={3} className="">
         
            </Grid>
            <Grid item xs={9} className="chatdetail">
          <p className="chatlabel">Catherine</p>
          <p  className="chattext">Good Morning everyone!
Hope you all are good</p>
            </Grid>
            </Grid>
            </div>
            <div className="singlechatmsgholder received">
          <Grid container spacing={2} className="gridcontainer chatmsgholdermaindiv">
          <Grid item xs={3} className="">
          <img className="" src={imgUrl.peer1} />
            </Grid>
            <Grid item xs={9} className="chatdetail">
          <p className="chatlabel">Catherine</p>
          <p  className="chattext">Good Morning everyone!
Hope you all are good</p>
            </Grid>
            </Grid>
            </div>
          </div>
        </Grid>
       
        
       
       
        </div>
        <div className="bottommenudiv">
        <Grid container spacing={2} className="gridcontainer">
          <div className=" w-100">
          <Grid container spacing={1} className="gridcontainer menuholder">
          <Grid item xs={1} className="d-flex align-items-center justify-content-center">
          <img className="" src={imgUrl.chatcamera} />
         
          </Grid>
         
          <Grid item xs={10} className="">
          <Grid container spacing={0} className="gridcontainer chatmiddlesection">
          <Grid item xs={10}> 
          <TextField id="standard-basic" label="" defaultValue="Type message here" />
          </Grid>
          <Grid item xs={1}> 
          <img className="" src={imgUrl.chatattach} /></Grid>
          
          <Grid item xs={1}> 
          <img className="" src={imgUrl.chatmic} /></Grid>
          </Grid>
         
          </Grid>
          <Grid item xs={1} className="d-flex align-items-center justify-content-center">
          <img className="" src={imgUrl.chatsend} />
        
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
const transSettings = withTranslation()(NewForumChatpage);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
