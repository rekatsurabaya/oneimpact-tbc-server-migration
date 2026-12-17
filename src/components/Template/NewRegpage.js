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
import NavigateBeforeIcon from '@material-ui/icons/NavigateBefore';
import NavigateNextIcon from '@material-ui/icons/NavigateNext';

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Slider from "react-slick";
import Progressbarpage from "./progreebarpage";
import TextField from '@material-ui/core/TextField';
import CheckCircleOutlineIcon from '@material-ui/icons/CheckCircleOutline';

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

class NewRegpage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      
    };

  }


  componentDidMount() {
   
  }




  render() {

    var settings = {
      dots: true,
      infinite: false,
      arrows: false,
      speed: 500,
      slidesToShow: 1,
      swipeToSlide: true,
      adaptiveHeight: true,
      slidesToScroll: 1,
      fade: false,
      beforeChange: this.nextClick,
      afterChange: this.afterChange,
    };
   
    return (
      <div className="newregpage">
        <div className="benfslidertopsection">
        <Grid container spacing={2} className="gridcontainer">
          <div className="newregpagetopheader w-100">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={2} className="d-flex align-items-center">
            <NavigateBeforeIcon></NavigateBeforeIcon>
          </Grid>
          <Grid item xs={8} className="text-center">
          <img className="" src={imgUrl.longlogo} />
          </Grid>
          <Grid item xs={2}>
          
          </Grid>
         
         
          </Grid>
         
          </div>
        </Grid>
        <Grid container spacing={2} className="gridcontainer progressbarholder">
      
      <Grid item xs={12}>
        <Progressbarpage></Progressbarpage>
        </Grid>
     
        </Grid>
        </div>
        <div className="sliderpagecontent">
         
        {/* <Grid container spacing={2} className="gridcontainer progressbarholder">
      
        <Grid item xs={12}>
          <Progressbarpage></Progressbarpage>
          </Grid>
       
          </Grid> */}
        
      <Grid container spacing={2} className="gridcontainer regquestionholderdiv">
          <div className="w-100 getstartedholder">
          <Grid container spacing={2} className="gridcontainer getstartedsection">
          <Grid item xs={12}>
          
            <Slider {...settings}>
          <div>
          
           <p className="regformtitle">Let’s have a username</p>
           <p> <TextField id="standard-basic" label="" defaultValue="Ex. John Doe" /></p>
          </div>
          <div>
         
          <p className="regformtitle">Please choose an avatar</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={3}>
            <div className="pos-relative">
          <img className="user-avatarimg" src={imgUrl.user1} />
          <span className="activecheckmark">
            <CheckCircleOutlineIcon></CheckCircleOutlineIcon>
          </span>
          </div>
          </Grid>
          <Grid item xs={3}>
          <img className="user-avatarimg" src={imgUrl.user2} />
          </Grid>
          <Grid item xs={3}>
          <img className="user-avatarimg" src={imgUrl.user3} />
          </Grid>
          <Grid item xs={3}>
          <img className="user-avatarimg" src={imgUrl.user4} />
          </Grid>
          </Grid>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={3}>
          <img className="user-avatarimg" src={imgUrl.user5} />
          </Grid>
          <Grid item xs={3}>
          <img className="user-avatarimg" src={imgUrl.user6} />
          </Grid>
          <Grid item xs={3}>
          <img className="user-avatarimg" src={imgUrl.user7} />
          </Grid>
          <Grid item xs={3}>
          <img className="user-avatarimg" src={imgUrl.user8} />
          </Grid>
          </Grid>
          </div>
          <div>
         
          <p className="regformtitle">You are a</p>
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12}>
            <div className="optionvaluediv">
              <p>Patient</p>
            </div>
            <div className="optionvaluediv">
              <p>Representative of person with TB</p>
            </div>
            <div className="optionvaluediv">
            <p>Community Health Worker</p>
            </div>
            <div className="optionvaluediv">
            <p>Care Provider (Doctor/Nurse)</p>
            </div>
            <div className="optionvaluediv">
            <p>Civil Societ/ Community Organization Member</p>
            </div>
            <div className="optionvaluediv">
            <p>Others</p>
            </div>
          </Grid>
          </Grid>
          </div>
         
        </Slider>
          </Grid>
       
         
          
          </Grid>
         
         
       
          
          </div>
        </Grid>
        <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getstartedholder">
          <Grid container spacing={2} className="gridcontainer getstartedsection">
          <Grid item xs={12}>
          
          <p className="text-center mt-0px">
            <button className="getstartedbtn">Next</button>
           </p>
           <p>
            <a  className="skiplinkbtn">Skip <NavigateNextIcon></NavigateNextIcon></a>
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
const transSettings = withTranslation()(NewRegpage);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
