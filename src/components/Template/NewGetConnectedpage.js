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
import Fab from '@material-ui/core/Fab';
import Getconnectedtabs from "./getconnectedtabs.js";
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { Link } from "react-router-dom";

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

class NewGetConnectedpage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      
    };

  }


  componentDidMount() {
   
  }

  goToOnboarding(){
    this.props.history.push('/Onboarding')
  }

  render() {
   
    return (
      <div>

        <div class="container">
          <div class="col-lg-10 mx-auto p-4">
            <div class="row d-flex align-items-center justify-content-center headerlogorowdiv">
                <div class="d-inline w-fitcontent">
                    <img src={imgUrl.logo1} class="img-fluid"/>
                    <img src={imgUrl.logo2} class="img-fluid"/>
                    <img src={imgUrl.logo3} class="img-fluid"/>
                </div>
            </div>
          </div>
        </div>

        <Grid container spacing={2} className="mx-auto p-5 pt-4">
          <Grid item xs={12}>
            <p class="text-center mb-0 apptitle">FORM ADUAN <br/>
                      BAGI PASIEN DAN PENYINTAS TBC
            </p>
          </Grid>
        </Grid>

      <div className="newgetconnectedpage">
        <div className="pagecontentholder">
      <Grid container spacing={2} className="gridcontainer">
          <div className="w-100 getstartedholder pt-0px">
          <Grid container spacing={2} className="gridcontainer">
          <Grid item xs={12} className="pt-0px pl-0px pr-0px">
            <Getconnectedtabs></Getconnectedtabs>
            </Grid>
            </Grid>
        
          
          </div>
        </Grid>
       
        
       
        {/* <Fab color="" aria-label="add" className="botfabbtn">
        <img className="stoptblogoimg" src={imgUrl.boticon} />
      </Fab> */}
      {/* <WhatsappFunComp></WhatsappFunComp> */}
        </div>
      </div>

      <Grid container spacing={2} className="mx-auto p-5 pt-4 mt-3 pt-3">
          <Grid item xs={12} className="hotlinelink">
            <Link onClick={() => this.goToOnboarding()}>
              <p class="text-center" className="homelinkredbtn hotlinebtn">
                <ExitToAppIcon></ExitToAppIcon>
                <span>Kembali ke Beranda</span>
              </p>
            </Link>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
            <Grid item xs={12} className="row d-flex justify-content-center mb-3">
              <p class="footertext">ⓒ 2022 POP TB Indonesia. All Rights Reserved</p>
            </Grid>
        </Grid>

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
const transSettings = withTranslation()(NewGetConnectedpage);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
