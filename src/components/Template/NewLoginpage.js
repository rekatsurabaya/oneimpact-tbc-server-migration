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
import InputLabel from '@material-ui/core/InputLabel';
import MenuItem from '@material-ui/core/MenuItem';
import FormHelperText from '@material-ui/core/FormHelperText';
import Select from '@material-ui/core/Select';
import Loginselect from './loginselect.js';
import Logincheckbox from './logincheckbox.js';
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
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120,
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
  },
}));

class NewLoginpage extends Component {
  
  constructor(props) {
    super(props);

    this.state = {
      
    };

  }

  

  componentDidMount() {
   
  }




  render() {
   
  
    return (
      <div className="newloginpage">
        <div className="logintopsection">
        <Grid container spacing={2} className="gridcontainer">
          <div className="logintopheader w-100">
          <Grid container spacing={2} className="gridcontainer">
         
          <Grid item xs={12} className="text-center">
          <img className="stoptblogoimg" src={imgUrl.longlogo} />
          </Grid>
         
          
          </Grid>
         
          </div>
        </Grid>
        </div>
        <div className="loginformholder">
      <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 loginformsectionholder">
          <Grid container spacing={2} className="gridcontainer loginformsection">
          <Grid item xs={12}>
            <p className="loginformtitle">Please Select Language</p>
           <Loginselect></Loginselect>
           <Grid container spacing={2} className="gridcontainer mt-25px">
           <Grid item xs={2} className="pl-0px"><Logincheckbox></Logincheckbox></Grid>
           <Grid item xs={10}>
            <p className="zero accepttext">I accept <a className="accepttextlink">Terms of service</a> and  
<a className="accepttextlink">Privacy Policy</a></p>
           </Grid>
           </Grid>
           <p className="text-center mt-40px">
            <button className="getstartedbtn">Get Started</button>
           </p>
          
          </Grid>
        
         
          
          </Grid>
         
         
         
          
          </div>
        </Grid>
       
       
       
      
        </div>
        <div className="loginformholder loginformlogoholder">
      <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 loginformsectionholder">
          <Grid container spacing={2} className="gridcontainer loginformsection">
          <Grid item xs={8} className="d-flex align-items-center">
            <p className="zero text-center w-100">
            <img className="" src={imgUrl.stoptblogo} />
            </p>
          
           
          
          
          </Grid>
          <Grid item xs={4}  className="d-flex align-items-center">
            <p className="zero text-center w-100">
            <img className="" src={imgUrl.unopslogo} />
            </p>
          
           
          
          
          </Grid>
        
         
          
          </Grid>
          <Grid container spacing={2} className="gridcontainer loginformsection">
          <Grid item xs={5} className="d-flex align-items-center">
            <p className="zero text-center w-100 poweredbytext">
           Powered by
            </p>
          
           
          
          
          </Grid>
          <Grid item xs={7}  className="d-flex align-items-center">
            <p className="zero text-center w-100">
            <img className="" src={imgUrl.durelogo} />
            </p>
          
           
          
          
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
const transSettings = withTranslation()(NewLoginpage);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
