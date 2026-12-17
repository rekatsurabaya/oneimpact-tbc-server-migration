import React, { Component } from "react";
import i18next from "i18next";
import { connect } from "react-redux";
import SearchBar from "material-ui-search-bar";
import swal from "sweetalert";
import { withTranslation } from "react-i18next";
import Typography from "@material-ui/core/Typography";
import SwipeableDrawer from '@material-ui/core/SwipeableDrawer';
import TextField from "@material-ui/core/TextField";
import Slider from "@material-ui/core/Slider";
import Box from "@material-ui/core/Box";
import SpeedDial from '@material-ui/lab/SpeedDial';
import SpeedDialIcon from '@material-ui/lab/SpeedDialIcon';
import SpeedDialAction from '@material-ui/lab/SpeedDialAction';
import SettingsIcon from '@material-ui/icons/Settings';
import FilterListIcon from '@material-ui/icons/FilterList';
import ListAltIcon from '@material-ui/icons/ListAlt';
import AutorenewIcon from '@material-ui/icons/Autorenew';
import PropTypes from "prop-types";
import {   
  withStyles,
  makeStyles,
  withTheme, } from "@material-ui/core/styles";
import Grid from '@material-ui/core/Grid';
import * as _ from "lodash";
import CategoryIcon from '@material-ui/icons/Category';
import LocationOnIcon from '@material-ui/icons/LocationOn';
import DirectionsIcon from '@material-ui/icons/Directions';
import { removeSpacetoLowerCase } from '../../api/helper';
import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import WhatsappFunComp from "./WhatsappFunComp";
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
import { logError } from "../../helpers/auth";
import moment from 'moment';
import { setLsData, getLsData, removeLsData } from "../../service/lsencryption";
import MenuIcon from '@material-ui/icons/Menu';
import NotificationsNoneIcon from '@material-ui/icons/NotificationsNone';
import HelpOutlineIcon from '@material-ui/icons/HelpOutline';
import SearchIcon from '@material-ui/icons/Search';
import MicIcon from '@material-ui/icons/Mic';
import { firebaseConfig } from "../../service/firebase";
import Map from "../Nearme/Map";
import BottomSheet2 from "../Nearme/BottomSheet";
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

const store = createStore(reducer);
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={3}>
          <Typography component={"div"}>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

function a11yProps(index) {
  return {
    id: `full-width-tab-${index}`,
    "aria-controls": `full-width-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme) => ({
  root: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: theme.palette.background.paper,
  },
  nested: {
    paddingLeft: theme.spacing(4),
  },
  speedDialroot: {
    height: 380,
    transform: 'translateZ(0px)',
    flexGrow: 1,
  },
  speedDial: {
    position: 'absolute',
    bottom: theme.spacing(2),
    right: theme.spacing(2),
  },
}));

class NewGetAccesspage extends Component {
  constructor(props) {
    super(props);

    this.state = {

      isLoading: true,
      value: 0,
      markerList: [],
      originalList: [],
      markerType: [],
      markerText: "imonitor",
      position: [],
      lat: -17.895114303749143,
      lng: 38.41781616210938,
      latlngupdated: false,
      zoom: 2,
      tabList: [],
      radius: 1000,
      distance: 10,
      pagetoken: '',
      mapcounter: 0,
      content: 0,
      openbottom: false,
      openSpeedDail: true,
      checkedArr: [],
      open: false,
      googlepagecount: false,
      openslider: false,
      divisible: false
    };
    // this.handleChange = this.handleChange.bind(this);
    // this.handleChangeIndex = this.handleChangeIndex.bind(this);
    // this.handleOpen = this.handleOpen.bind(this);
    // this.handleClose = this.handleClose.bind(this);
    // this.handlePopupClose = this.handlePopupClose.bind(this)
    this.handleClickOpen = this.handleClickOpen.bind(this)
    // this.handleCheckbox = this.handleCheckbox.bind(this)
    this.handleChangeSlider = this.handleChangeSlider.bind(this)
    this.handleClickSliderOpen = this.handleClickSliderOpen.bind(this)
    this.handleSliderClose = this.handleSliderClose.bind(this)
    // this.syncOnlineData = this.syncOnlineData.bind(this);
    this.togglevisible = this.togglevisible.bind(this)
    this.openBottomsheet = this.openBottomsheet.bind(this);
    this.handleOnSearch = this.handleOnSearch.bind(this);
    this.cancelSearch = this.cancelSearch.bind(this);
  }


  componentDidMount() {
    this.getCurrentLocation();
    setTimeout(() => {
      this.getNearMelist();
    }, 1000)
    this.getNearMeTypes();
    this.triggerOnResume();
  }

  componentWillUnmount() {
    setLsData('mapfilters', []);
  }

  handleOnSearch(e) {
    try {
      if (this.state) {
        let topicList = _.cloneDeep(this.state.markerList);
        let filtered = [];
        filtered = topicList.filter(function (str) {
          return removeSpacetoLowerCase(str.name).indexOf(removeSpacetoLowerCase(e)) !== -1;
        });
        this.setState({
          markerList: filtered,
        });
        if (e.length == 0) {
          this.setState({
            markerList: this.state.originalList,
          });
        }
        console.log("text>>", e, filtered, this.state.markerList)
      }
    } catch (err) {
      console.log(err)
    }
  }

  cancelSearch(e) {
    let self = this;
    self.setState({
      markerList: self.state.originalList,
    });
  }

  triggerOnResume() {
    var that = this;
    try {
      if (window.cordova) {
        document.addEventListener("deviceready", function () {
          document.addEventListener("resume", function () {
            console.log('GPS on resume')
            setTimeout(function () { that.getCurrentLocation(); }, 1500);
          }, false);
        }, false);
      }
    } catch (err) {
      console.log(err)
    }
  }

  getCurrentLocation() {
    try {
      var that = this;
      var options = {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      };

      //console.log(this.mapRef);

      let counter = this.state.mapcounter + 1;
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          function (position) {
            console.log('position:', position);
            let arr = [position.coords.latitude, position.coords.longitude];
            that.setState({
              mapcounter: counter,
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              latlngupdated: true,
              isLoading: false,
              zoom: 13,
              position: arr
            });
            // that.setState({ position: arr });
            setTimeout(() => {
              that.getNearMelist();
            }, 1000)
          },
          that.locationerror(),
          options
        );
      } else {
        setTimeout(() => {
          that.getNearMelist();
        }, 1000)
        //that.setState({ position: [] });
      }
    } catch (err) {
      console.log(err)
    }

  }

  syncOnlineData() {
    this.componentDidMount();
  }

  locationerror() {
    console.log('location error')
    setTimeout(() => {
      this.getNearMelist();
    }, 1000)
    if (window.cordova) {
      window.cordova.dialogGPS()
    } else {
      // swal({
      //   text: "Geolocation is not enabled. Please enable to use this feature",
      //   icon: "warning",
      //   button: "setting",
      // }).then((val) => {
      //   window.open('https://support.google.com/chrome/answer/142065?hl=en','_BLANK')
      // });
    }
  }

  getNearMelist() {
    if (navigator.onLine) {
      let Proximitydist = getLsData("Proximity") ? getLsData("Proximity") : this.state.distance;
      let finaldist = parseInt(Proximitydist)
      let finallangid = parseInt(this.props.langId)
      let finallat = (this.state.lat).toString();
      let finallng = (this.state.lng).toString();
      var param = {
        latitude: finallat,
        longitude: finallng,
        distance: finaldist,
        tags: [],
        isactive: 1,
        // languageId: finallangid,
        communityId: this.props.communityuid,
      };

      console.log("params1::", param)
      if (this.state) {
        Services.searchnearme(param).then((res) => {
          try {
            if (res && res.data && res.data.data && res.data.data.length > 0) {
              this.setState({ markerList: res.data.data, originalList: res.data.data, isLoading: false, });
              this.filterMaplist(res.data.data, getLsData("mapfilters"));
              console.log("state::", this.state)
            } else {
              this.getGoogleNearMe();
            }
          } catch (err) {
            console.log("Error::", err);
            this.getGoogleNearMe();
          }
        }).catch((err) => {
          this.getGoogleNearMe();
        });
      }
    }
  }

  getGoogleNearMe() {
    let GoogleProximitydist = getLsData("GoogleProximity") ? getLsData("GoogleProximity") : this.state.radius;
    let finaldist = parseInt(GoogleProximitydist)
    var param = {
      apiKey: firebaseConfig.googleMapKey,
      lat: this.state.lat,
      lng: this.state.lng,
      radius: finaldist, // radius is in metres
      pagetoken: '',
      keywords: "hospital", //googleTypes
    };
    console.log("GoogleMapApi params", param)
    Services.getGoogleNearme(param).then((data) => {
      try {
        console.log("googlepagedata", data)
        if (data && data.data && data.data.results && data.data.results.length > 0) {
          this.setState({ markerList: data.data.results, originalList: data.data.results, markerText: "google", isLoading: false, });
          //if google api returns more than 20 results, pagination is implemented to fetch next page results
          if (data.data.next_page_token) {
            this.setState({
              googlepagecount: true,
              pagetoken: data.data.next_page_token,
              isLoading: false,
            });
            setTimeout(() => {
              this.googleMapPageFetch();
            }, 4000);
          }
          // this.filterMaplist(data.data.results,getLsData("mapfilters"));
        }
        else {
          this.setState({ markerList: [], isLoading: false, });
        }
      } catch (err) {
        console.log(err)
      }
    });
  }

  googleMapPageFetch() {
    if (this.state && this.state.googlepagecount) {
      if (this.state && this.state.pagetoken) {
        let GoogleProximitydist = getLsData("GoogleProximity") ? getLsData("GoogleProximity") : this.state.radius;
        let finaldist = parseInt(GoogleProximitydist)
        var param = {
          apiKey: firebaseConfig.googleMapKey,
          lat: this.state.lat,
          lng: this.state.lng,
          radius: finaldist,
          pagetoken: this.state.pagetoken,
          keywords: "hospital", //googleTypes
        };
        console.log("GoogleMapApi params", param)
        Services.getGoogleNearme(param).then((data) => {
          try {
            console.log("googlepage1data", data)
            if (data && data.data && data.data.results && data.data.results.length > 0) {
              let mainMarkerList = this.state.markerList.concat(data.data.results);
              let mainOriginalList = this.state.originalList.concat(data.data.results);
              console.log("finalgooglemaplist", mainMarkerList, mainOriginalList)
              this.setState({
                markerList: mainMarkerList,
                originalList: mainOriginalList,
                pagetoken: data.data.next_page_token,
                markerText: "google",
                isLoading: false,
              });
              if (data && data.data.next_page_token) {
                var params = {
                  apiKey: firebaseConfig.googleMapKey,
                  lat: this.state.lat,
                  lng: this.state.lng,
                  radius: finaldist,
                  pagetoken: this.state.pagetoken,
                  keywords: "hospital", //googleTypes
                };
                setTimeout(() => {
                  Services.getGoogleNearme(params).then((data) => {
                    try {
                      console.log("googlepage1data", data)
                      if (data && data.data && data.data.results && data.data.results.length > 0) {
                        let mainMarkerList = this.state.markerList.concat(data.data.results);
                        let mainOriginalList = this.state.originalList.concat(data.data.results);
                        console.log("finalgooglemaplist", mainMarkerList, mainOriginalList)
                        this.setState({
                          markerList: mainMarkerList,
                          originalList: mainOriginalList,
                          markerText: "google",
                          isLoading: false,
                        });
                      }
                    } catch (err) {
                      console.log(err)
                    }
                  })
                }, 6000);
              }
            }
          } catch (err) {
            console.log(err)
          }
        })
      }
    }
  }


  getNearMeTypes() {
    let that = this;
    if (navigator.onLine) {
      var param = {
        communityId: that.props.communityuid,
        isactive: 1,
        languageId: that.props.langId,
        alltypes: false,
      };
      OffileDb.getData("NearmeTypes").then(function (result) {
        console.log("NearmeTypes result>>", result)
        if (result && !result.error) {
          that.setState({
            markerType: result.data,
            checkedArr: getLsData("mapfilters") ? getLsData("mapfilters") : [result.data[0].type]
          })
        } else {
          Services.getNearMeTypes(param, 'slowinternet').then((data) => {
            try {
              if (data && data.data && data.data.data && data.data.data.length > 0) {
                if (!getLsData("mapfilters")) {
                  that.setState({
                    markerType: data.data.data,
                    checkedArr: []
                  });
                }
                else {
                  that.setState({
                    markerType: data.data.data,
                    checkedArr: getLsData("mapfilters")
                  });
                }
                if (!getLsData("mapfilters")) {
                  setLsData("mapfilters", that.state.checkedArr)
                }
                OffileDb.setData("NearmeTypes", data.data.data)
              }
            } catch (err) {
              console.log("Error::", err);
            }
          });
        }
      });
    } else {
      that.loadOfflineNearmeTypes();
    }
  }

  filterMaplist(maplist, arr) {
    try {
      var originalList = this.state.originalList
      if (arr && arr.length > 0) {
        var filteFlist = originalList.filter(obj => arr.includes(obj.type))
        this.setState({
          markerList: filteFlist,
        })
      }
      else {
        var filterFlist = maplist.filter(obj => arr.includes(obj.type))
        this.setState({
          markerList: originalList,
        })
      }
    } catch (err) {
      console.log(err)
    }

  }


  loadOfflineNearmeTypes() {
    var that = this;
    OffileDb.getData("NearmeTypes").then(function (result) {
      console.log("NearmeTypes result>>", result)
      if (result && !result.error) {
        that.setState({
          markerType: result.data,
          checkedArr: getLsData("mapfilters") ? getLsData("mapfilters") : [result.data[0].type]
        })
      }
    });
  }

  handleFilterCLick(type) {
    var ele = document.getElementById(type)
    if (ele.className.includes("active")) {
      ele.classList.remove("active")
    } else {
      ele.classList.add("active")
    }
    try {
      var array = [...this.state.checkedArr]; // make a separate copy of the array
      const { templateID } = this.props;
      var index = array.indexOf(type)
      if (!ele.className.includes("active")) {
        if (index !== -1) {
          array.splice(index, 1);
          this.setState({ checkedArr: array });
          setLsData("mapfilters", array)
        }
      } else {
        array.push(type)
        this.setState({ checkedArr: array });
        setLsData("mapfilters", array)
      }
      this.filterMaplist(this.state.markerList, array)
    } catch (err) {
      console.log(err)
    }

  }

  openBottomsheet() {
    this.setState({
      openbottom: !this.state.openbottom
    })
  }

  onDismiss() {
    this.setState({
      openbottom: false
    })
  }

  openListBottomSheet = () => {
    try {
      this.setState({
        openbottom: true,
        openSpeedDail: false,
      })
    } catch (err) {
      console.log(err)
    }
  }

  handleSliderClose() {
    try {
      this.setState({ openslider: false });
      setTimeout(() => {
        this.getNearMelist();
      }, 1000)
      this.resetMap();
    } catch (err) {
      console.log(err)
    }
    // console.log("state::",this.state)
  }

  handleChangeSlider = (event, newValue) => {
    try {
      this.setState(
        {
          radius: newValue * 500,
          distance: newValue / 2,
        }
      );
      setLsData("Proximity", this.state.distance);
      setLsData("GoogleProximity", this.state.radius);

      // this.getNearMelist();
      // this.resetMap();
    }
    catch (err) {
      console.log("Error::", err);
    }
  };

  togglevisible(status) {
    this.setState({
      divisible: true
    })
  }

  handleClickOpen() {
    this.setState({ open: true });
  }
  handleClickSliderOpen() {
    this.setState({ openslider: true });
  }

  resetMap() {
    let key = this.state.mapcounter + 1;
    this.setState({
      mapcounter: key
    })
  }

  render() {
    const { t, classes, templateID } = this.props;
    let Proximitydist = getLsData("Proximity") ? getLsData("Proximity") : this.state.distance;
    let bgStyles = templateID == 2 ? { background: this.props.componentbgcolor } : {};
    console.log("accesstabprops>>", this.props)
    var list = []
    if (this.props && this.props.markerList && this.props.markerList.length > 0) {
      this.props.markerList.map((mark, i) => {
        list.push(
          <Grid key={i} container spacing={3} className="gridcontainer maplistcontainerdiv">
            {/*<Grid item xs={2} className="zero text-center">
              <p className="zero hospitalicon"><img src={imgUrl.mapdefult} /> </p>
            </Grid>*/}
            <Grid item xs={12} className="zero">
              <p className="zero listname mb-15px">{mark.name}</p>
              <Grid container spacing={0} className="gridcontainer mt-10px">
                <Grid item xs={1}>
                  <p className="zero listsubtext"><CategoryIcon /></p>
                </Grid>
                {(mark && mark.types && mark.types[0]) ?
                  (
                    <Grid item xs={11}>
                      <p className="zero listsubtext">{mark.types[0]}</p>
                    </Grid>
                  ) : ("")
                }
              </Grid>

              <Grid container spacing={0} className="gridcontainer mt-10px">
                <Grid item xs={1}>
                  <p className="zero listsubtext"><LocationOnIcon /></p>
                </Grid>
                {(mark && mark.vicinity) ?
                  (
                    <Grid item xs={11}>
                      <p className="zero listsubtext">{mark.vicinity}</p>
                    </Grid>
                  ) : ("")
                }
              </Grid>


              <p className="zero mt-10px"><button className="nearmebutton" onClick={() => this.handleClick(mark)}><DirectionsIcon></DirectionsIcon> Directions</button></p>
            </Grid>
          </Grid>
        )
      })
    }

    return (
      <div className="newgetaccesspage">
        {/* <Grid container spacing={2} className="gridcontainer">
          <div className="hometopheader w-100">
          <Grid container spacing={2} className="gridcontainer menuholder">
          <Grid item xs={1}>
          <ChevronLeftIcon></ChevronLeftIcon>
          </Grid>
          <Grid item xs={11}>
          <p class="sectiontitleheading">Get Access</p>
          </Grid>
          </Grid>
          </div>
        </Grid> */}
        <div className="pagecontentholder">
          <Grid container spacing={2} className="gridcontainer">
            <div className="w-100 getstartedholder pt-0px pb-0px">
              <Grid container spacing={2} className="gridcontainer getaccesssection pos-relative zindexten">
                <Grid container spacing={2} className="menuholder searchbardiv">
                  <Grid item xs={12}>
                    <SearchBar
                      placeholder={t('Search anything here')}
                      className="homesearchbardiv"
                      onChange={(e) => this.handleOnSearch(e)}
                      onCancelSearch={(e) => this.cancelSearch(e)}
                    />
                    <div>{list}</div>
                  </Grid>
                </Grid>
              </Grid>
              <Grid container spacing={2} className="gridcontainer getaccesssection pos-relative zindexten">
                <Grid item xs={12}>
            <div className="accesstaglinkholder getnewaccess">
            {
                        this.state.markerType.map((m,i)=>{

                          return  <div onClick={(e)=>this.handleFilterCLick(m.type)}>
                          <a className="getaccesslinktag" id={m.type} >{m.type}</a>
                          </div>
                        })
                      }
            </div>
          </Grid>
              </Grid>
              <Grid container spacing={0} className="gridcontainer mt-15px ">
                <Grid item xs={12} className="getaccessmapholderwrap">
                  <div className="zero getaccessmapholder">
                    <Map
                      key={this.state.mapcounter}
                      markerList={this.state.markerList}
                      position={this.state.position}
                      markerType={this.state.markerType}
                      markerText={this.state.markerText}
                      componentbgcolor={this.props.componentbgcolor}
                      templateID={templateID}
                      filterMaplist={(i) => this.filterMaplist(i)}
                      togglevisible={this.togglevisible}
                    ></Map>
                    <Button variant="contained" color="primary" disableElevation style={bgStyles} className="mapsettingsbtn" onClick={this.handleClickSliderOpen}> {t('Settings')}  </Button>
                    {/* {this.state.divisible ?
                            <div className={classes.speedDialroot + " nearmeSpeedDial"}>
                              <SpeedDial
                                ariaLabel="SpeedDial openIcon example"
                                className={classes.speedDial}
                                hidden={true}
                                icon={<SpeedDialIcon openIcon={<MenuIcon />} />}
                                onClose={this.handleClose}
                                onOpen={this.handleOpen}
                                open={true}
                              >
                                <SpeedDialAction
                                  key="list"
                                  icon={<ListAltIcon />}
                                  tooltipTitle="list"
                                  onClick={() => this.openListBottomSheet(1)}
                                />
                                <SpeedDialAction
                                  key="settings"
                                  icon={<SettingsIcon />}
                                  tooltipTitle="settings"
                                  onClick={() => this.handleClickSliderOpen()}
                                />
                                <SpeedDialAction
                                  key="mapreset"
                                  icon={<AutorenewIcon />}
                                  tooltipTitle="mapreset"
                                  onClick={() => this.resetMap()}
                                />
                              </SpeedDial>
                            </div> : ""} */}
                  </div>
                </Grid>
              </Grid>
            </div>
          </Grid>

          {/* <Fab color="" aria-label="add" className="botfabbtn">
        <img className="stoptblogoimg" src={imgUrl.boticon} />
      </Fab> */}
          {/* <WhatsappFunComp></WhatsappFunComp> */}
          <SwipeableDrawer
          anchor='bottom'
          disableSwipeToOpen={true}
          className="mapslidermaindiv"
          open={this.state.openslider}
          hysteresis={1}
          onClose={this.handleSliderClose}
          minFlingVelocit="300px"
        >
          <div className="nearmeslider">
            <Box sx={{ width: "100%" }}>
              <TextField
                id="standard-basic"
                label=""
                value={t("Proximity ") + ("- ") + Proximitydist + t(" KM")}
                style={{ 'width': '200px', 'color': 'black' }}
                disabled
                InputProps={{ disableUnderline: true }}
              />
              <Slider
                defaultValue={30}
                min={1}
                onChange={this.handleChangeSlider}
                value={(Proximitydist) * 2}
                valueLabelDisplay="off"
              />
            </Box>
            <Box sx={{ width: 150 }}>
              {/* <Button variant="contained" color="primary" disableElevation style={bgStyles} className="mapsliderbackbtn" onClick={this.handleSliderClose}> {t('Close')}  </Button> */}
              <Button variant="contained" color="primary" disableElevation style={bgStyles} className="mapslidersubmitbtn" onClick={this.handleSliderClose}> {t('Set')}  </Button>
            </Box>
          </div>
        </SwipeableDrawer>
        </div>
        {!this.state.openbottom && <div className="nearmetrig" onClick={() => this.openBottomsheet()}>&#x2015;&#x2015;&#x2015;</div>}
        {
          this.state && this.state.openbottom &&
          <BottomSheet2
            open={this.state.openbottom}
            markerText={this.state.markerText}
            position={this.state.position}
            markerType={this.state.markerType}
            markerList={this.state.markerList}
            communityuid={this.props.communityuid}
            onDismiss={() => this.onDismiss()}
            tablist={this.state.tabList}
            handleChangeIndex={(i) => this.handleChangeIndex(i)}
          >
          </BottomSheet2>
        }
      </div>
    );
  }
}

NewGetAccesspage.propTypes = {
  classes: PropTypes.object.isRequired,
};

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
const stylesaccess = withStyles(useStyles)(NewGetAccesspage)
const transSettings = withTranslation()(stylesaccess);
const routeSettings = withRouter(transSettings);
export default connect(mapStateToProps, { setLangID, setSelectedComponentObject })(routeSettings);
