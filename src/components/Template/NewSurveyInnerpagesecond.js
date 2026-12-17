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
import Bottommenu from './bottommenu.js';
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import Progressbarpage from "./progreebarpage";
import NavigateNextIcon from '@material-ui/icons/NavigateNext';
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

class NewSurveyInnerpagesecond extends Component {
  constructor(props) {
    super(props);

    this.state = {
      
    };

  }


  componentDidMount() {
   
  }




  render() {
   
    return (
      <div className="newsurveyinnerpage">
        <Grid container spacing={2} className="gridcontainer">
          <div className="hometopheader w-100">
          <Grid container spacing={2} className="gridcontainer menuholder">
          <Grid item xs={1}>
          <ChevronLeftIcon></ChevronLeftIcon>
          </Grid>
          <Grid item xs={11}>
          <p class="sectiontitleheading">Take Survey</p>
          </Grid>
         
         
          </Grid>
        
          </div>
        </Grid>
        <Grid container spacing={2} className="gridcontainer progressbarholder">
      
      <Grid item xs={12}>
        <Progressbarpage></Progressbarpage>
        </Grid>
     
        </Grid>
        <div className="pagecontentholder">
     
       
        <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getstartedholder pt-0px pb-0px">
        
        
          <Grid container spacing={0} className="gridcontainer mt-15px ">
          <Grid item xs={12}>
         <div className="surveyinnerpagemaindiv">
          <p className="getinvolvedinnerpageforminfo">Please select one of the options</p>
          <p className="getinvolvedinnerpagequestiontitle">Do you like the way the OneImpact application looks?</p>
          <div className="optionholderdiv">
            <p>Yes, like a lot</p>
            <p>Yes, like a little</p>
            <p>Not sure</p>
            <p>No, don’t like it much</p>
            <p>No, don’t like it at all</p>
          </div>
         
          <div className="text-center">
            <button className="actionbtn mt-10px">Next</button>
            <p className="mt-10px mb-10px">
            <a  className="skiplinkbtn">Skip <NavigateNextIcon></NavigateNextIcon></a>
           </p>
          </div>
         </div>
         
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
          <a className="botmenulink ">Report</a>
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
const transSettings = withTranslation()(NewSurveyInnerpagesecond);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
