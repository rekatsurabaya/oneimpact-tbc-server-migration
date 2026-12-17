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
import Menu from "@material-ui/icons/Menu";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import InfoIcon from '@material-ui/icons/Info';
import { setLangID, setSelectedComponentObject } from "../../redux/actions/appActions";
import { createStore } from 'redux';
import reducer from '../../redux/reducers/appReducer';
import WhatsappFunComp from "./WhatsappFunComp";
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
import Getinvolvedtabs from "./getinvolvedtabs.js";
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import { Link } from "react-router-dom";
import PermContactCalendarIcon from '@material-ui/icons/PermContactCalendar';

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

class NewGetInvolvedpage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      collapseflag: [false, false, false],
      langlist: [],
      menudrop: null,
      selected: getLsData('langId')
    };

  }

  componentDidMount() {
   this.getLangList()
   this.getTranslation(getLsData('langId'));
  }
  // clearLocalStorage() {
  //   var removeKeys = [
  //     'contentList', 
  //     'cmshistroy', 
  //     'currentslideindex',
  //     'datacleareddate', 
  //     'parentContentId',
  //     'isGreeted', 
  //     "obj", 
  //     "adminobj", 
  //     "tempuserobj", 
  //     "i18nextLng", 
  //     'BotInnit', 
  //     '_pouch_oneImpactDb', 
  //     "menuList", 
  //     "componentbgcolor", 
  //     "isTourOpen", 
  //     "_pouch_check_localstorage",
  //     'healthworkerflag',
  //     'isVoiceBotEnabled',
  //     'mapfilters',
  //     'knowyourrightsparentid',
  //     'Proximity',
  //     'GoogleProximity'
  //   ]
  //   removeKeys.forEach(obj => {
  //     removeLsData(obj)
  //   })
  // }
  goToOnboarding = () => {
    this.props.history.push('/Onboarding')
  }

  handleSubmenuClick(no) {
    if (no == 0) {
      this.setState({
        collapseflag: {
          [0]: !this.state.collapseflag[0],
          [1]: this.state.collapseflag[1]
        }
      });
    }
    else {
      this.setState({
        collapseflag: {
          [0]: this.state.collapseflag[0],
          [1]: !this.state.collapseflag[1]
        }
      });
    }
  };

  handleChange = (event) => {
    this.setState({ selected: event.target.value });
    this.getTranslationFromApi(event.target.value);
  };

  getLangList() {
    var that = this;
    if (navigator.onLine) {
      OffileDb.getData('langlist').then(function (result) {
        console.log("langlist result>>",result);
        if (!result.status && result.status != 404) {
          that.setState({
            langlist: result.data,
            isLoading: false
          });
        }else{
          var param = {
            communityId: that.props.communityuid,
          };
          Services.getLangList(param,'slowinternet').then((res) => {
            try {
              if (res.data.status == 200) {
                that.setState({
                  langlist: res.data.data
                });
                OffileDb.setData('langlist', res.data.data)
              }
              that.setState({ isLoading: false });
            } catch (err) {
              console.log("Error::", err);
              var errorObj = {
                component: 'Settings',
                method: 'getLangList',
                error: err
              }
              logError(errorObj);
            }
          });
        }
      });
    }else{
      OffileDb.getData('langlist').then(function (result) {
        if (!result.status && result.status != 404) {
          that.setState({
            langlist: result.data,
            isLoading: false
          });
        }
      });
    }  
  }

  getTranslation(id) {
    var that = this;
    var langId = getLsData('langId') != null ? getLsData('langId') : 1;
    if (navigator.onLine) {
      OffileDb.getData('tranlation-' + langId).then(function (result) {
        console.log("translation result>>",result);
        if (!result.status && result.status != 404) {
          let lan = result.data.locale;
          let tran = result.data.label;
          document.getElementsByTagName("body")[0].setAttribute("lag", lan);
          i18next.addResourceBundle(lan, "translations", tran, true, true);
          i18next.changeLanguage(lan);
          setLsData('langId', langId)
  
          that.setState(
            {
              translationLabel: result.data.label,
              isLoading: false
            },
          );
  
        } else {
          if (navigator.onLine) {
            var params = {
              communityId: that.props.communityuid,
              labelType: 'Mobile',
              languageId: id,
            };
            console.log("getCommunitywiseLabelsparams::",params)
            Services.getCommunitywiseLabels(params).then((res) => {
              try {
                if (res.data.status == 200) {
                  let lan = res.data.data.locale;
                  let tran = res.data.data.label;
                  document.getElementsByTagName("body")[0].setAttribute("lag", lan);
                  i18next.addResourceBundle(lan, "translations", tran, true, true);
                  i18next.changeLanguage(lan);
                  setLsData('langId', id)
                  that.props.setLangID(id);
                  OffileDb.setData("tranlation-" + id, res.data.data);
                  // reset bot language as app language changed
                  setLsData('botlanguage', lan);
                }
              } catch (err) {
                console.log("Error::", err);
                var errorObj = {
                  component: 'Settings',
                  method: 'getTranslation',
                  error: err
                }
                logError(errorObj);
              }
            });
          }else {
            that.loadOfflineTrans(id)
          }        
        }
      }); 
    }else {
      that.loadOfflineTrans(id)
    } 
  }

  getTranslationFromApi(id){
    if (navigator.onLine) {
      var params = {
        communityId: this.props.communityuid,
        labelType: 'Mobile',
        languageId: id,
      };
      console.log("getCommunitywiseLabelsparams::",params)
      Services.getCommunitywiseLabels(params).then((res) => {
        try {
          if (res.data.status == 200) {
            let lan = res.data.data.locale;
            let tran = res.data.data.label;
            document.getElementsByTagName("body")[0].setAttribute("lag", lan);
            i18next.addResourceBundle(lan, "translations", tran, true, true);
            i18next.changeLanguage(lan);
            setLsData('langId', id)
            // this.props.setLangID(id);
            OffileDb.setData("tranlation-" + id, res.data.data);
            // reset bot language as app language changed
            setLsData('botlanguage', lan);
          }
        } catch (err) {
          console.log("Error::", err);
          var errorObj = {
            component: 'Settings',
            method: 'getTranslationFromApi',
            error: err
          }
          logError(errorObj);
        }
      });
    }else {
      this.loadOfflineTrans(id)
    } 
  }

  loadOfflineTrans(id) {
    const { t } = this.props;
    var langId = getLsData('langId') != null ? getLsData('langId') : 1;
    setLsData('langId', id)
    OffileDb.getData('tranlation-' + id).then(function (result) {
      if (!result.status && result.status != 404) {
        let lan = result.data.locale;
        let tran = result.data.label;
        document.getElementsByTagName("body")[0].setAttribute("lag", lan);
        i18next.addResourceBundle(lan, "translations", tran, true, true);
        i18next.changeLanguage(lan);
        setLsData('langId', id)
        this.props.setLangID(id);
      } else {
        setLsData('langId', langId)
        swal({
          text: t("Sorry offline data for this language not available"),
          icon: "warning",
          button: t("Ok"),
        }).then((val) => {

        });
      }
    });
  }

  handleClick = (event) => {
    // setAnchorEl(event.currentTarget);
    this.setState({menudrop: event.target})
  };

  handleClose = () => {
    this.setState({menudrop: null})
  };

  render() {
   
    const { t } = this.props;

    return (
      <div>
        <Grid container spacing={2} className="mx-auto langtop-div">
          <Grid item xs={12}>
            <div className="language-div ">
              <div className="mr-20px language-btn-wrap">
                <ListItem button onClick={() => this.handleSubmenuClick(0)} className="changelangbtn">
                  {/* <ListItemIcon></ListItemIcon>
                    {menuicon}
                  </ListItemIcon> */}
                  <ListItemText primary={t('Change Language')} />
                  {this.state.collapseflag[0] ? <ExpandLess /> : <ExpandMore />}
                </ListItem>
                <Collapse in={this.state.collapseflag[0]} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding className="">
                    <ListItem button >
                      <FormControl component="fieldset" key="1">
                        <RadioGroup name="gender1" value={parseInt(this.state.selected)} >
                          {this.state && this.state.langlist && this.state.langlist.length > 0 && this.state.langlist.map((name) => (
                            <FormControlLabel
                              className="animate__animated animate__zoomIn animate__faster"
                              key={name.languageId}
                              value={name.languageId}
                              control={<Radio />}
                              label={name.languageName}
                              onChange={this.handleChange}
                            />
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </ListItem>
                  </List>
                </Collapse>
              </div>
              <div className="mr-20px">
                <Link onClick ={() =>  this.props.history.push("/layout/UserProfile")} >
                  <Button 
                    type="submit"
                    variant="contained"
                    color="primary"
                    disableElevation
                    className="profilesubmitbtn bluebtn profile-btn"  
                  >
                    <PermContactCalendarIcon></PermContactCalendarIcon>
                    {t('Profile')}
                  </Button>
                </Link>
              </div>
            </div>
          </Grid>
        </Grid>   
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

        <div className="newgetinvolvedpage services">
        <div className="pagecontentholder">
        <Grid container spacing={2} className="gridcontainer">
            <div className="w-100 getstartedholder pt-0px">
            <Grid container spacing={2} className="gridcontainer">
            <Grid item xs={12} className="pt-0px pl-0px pr-0px">
              <Getinvolvedtabs></Getinvolvedtabs>
              </Grid>
              </Grid>


            </div>
          </Grid>



          {/* <Fab color="" aria-label="add" className="botfabbtn">
          <img className="stoptblogoimg" src={imgUrl.boticon} />
        </Fab> */}
        <WhatsappFunComp></WhatsappFunComp>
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
const transSettings = withTranslation()(NewGetInvolvedpage);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
