import React, { Component } from "react";
import { connect } from "react-redux";
import { withTranslation} from "react-i18next";
import {withRouter } from "react-router-dom";
import OffileDb from "../../config/pouchDB";
import { auth } from "../../service/firebase";
import { logError, signInAnonymously } from "../../helpers/auth";
import {
  withStyles,
  makeStyles,
  withTheme,
} from "@material-ui/core/styles";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import Grid from "@material-ui/core/Grid";
import FormLabel from "@material-ui/core/FormLabel";
import FormControl from "@material-ui/core/FormControl";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import Button from "@material-ui/core/Button";
import TextField from "@material-ui/core/TextField";
//import "../../assets/css/customstyles.css";
import imgUrl from "../../assets/images/imageUrl.js";
import Loader from "../loaders/loader";
import Services from "../../api/api";
import swal from "sweetalert";
import EvidenceCapture from "./EvidenceCapture";
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";


const useStyles = makeStyles((theme) => ({
  root: {
    display: "flex",
  },
  formControl: {
    margin: theme.spacing(3),
  },
}));

class ChatProfile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      img: [],
      name: "",
      value: "",
      isLoading: true,
      userid: "",
      userProfile: {},
      avatarList: [],
      profilePic: "",
      cameraicon: imgUrl.cameraicon
    };
    this.nickNameInput = React.createRef();
    this.handleChange = this.handleChange.bind(this);
    this.handleChangeImage = this.handleChangeImage.bind(this);
    this.handleChangeName = this.handleChangeName.bind(this);
    this.updateUrl = this.updateUrl.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
  }

  componentDidMount() {
    try{
      gaLogEvent("Chat User", '', '');
      gaLogScreen("ChatProfile")
    }catch(err){
      console.log("err::", err);
    }
    console.log("componentDidMount>>", this.state);
    let avatar = [];
    Object.keys(imgUrl).map((imgKey) => {
      if (imgKey.includes("avatar")) {
        avatar.push({
          name: imgKey,
          url: imgUrl[imgKey],
        });
      }
    });

    this.setState(
      {
        img: avatar,
        isLoading: false,
      },
      () => {
        this.getUserDetail();
      }
    );
    let userId = null;
    console.log("patientobj", getLsData('patientobj'))
    if (getLsData('patientobj') && getLsData('patientobj') != undefined) {
      userId = getLsData('patientobj').id
    } else {
      userId = getLsData("obj").userId
    }
    var param = {
      "communityId": this.props.communityuid,
      "userId": userId
    }
    Services.getUserProfile(param).then((res) => {
      try{
        console.log("getUserProfile>>", res);
        if ((res?.data?.status == 200) && res.data?.data) {
          setLsData("UserName", res.data.data.profile && res.data.data.profile.nickName)
          OffileDb.setData("ChatUserDetails", res.data.data)
        }
      }catch(err){
        console.log("err::", err)
        var errorObj = {
          component: 'ChatProfile',
          method: 'componentDidMount',
          error: err
        }
        logError(errorObj);
      }
    });
  }

//   getAvatarList() {
//     let cloudname = getLsData('cloundName')
//     if(navigator.onLine){
//     let params = {
//       communityId: this.props.communityuid,
//       isactive: true,
//     };
//     Services.getAvatarByCommunityId(params).then((res) => {
//       try{
//         this.setState({ isLoading: false });
//         console.log("getAvatarList getUserProfile>>", res);
//         var tempAvtar = res.data.data;
//         tempAvtar.push({
//           communityId: this.props.communityuid,
//           id: 289,
//           nameOfAvatar: "image",
//           urlOfImage: this.state.profilePic || `https://res.cloudinary.com/${cloudname}/image/upload/v1624954050/survey/zhabopkezctrkxqu1guw.jpg`,
//         })
//         this.setState({
//           avatarList: tempAvtar
//         })
//       }catch(err){
//         console.log("err::", err)
//         var errorObj = {
//           component: 'ChatProfile',
//           method: 'getAvatarList',
//           error: err
//         }
//         logError(errorObj);
//       }
//     });
//   }
// }

syncOnlineData(){
  this.componentDidMount();
}

  getUserDetail() {
    let that = this;
    if(navigator.onLine){
    let userId = getLsData("obj").userId;
    let params = {
      communityId: that.props.communityuid,
      userId: userId,
    };
    that.setState({ isLoading: true });
    console.log('userId>>', params)
    OffileDb.getData("ChatUserDetails").then(function (result) {
      console.log("ChatUserDetails result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({
          userProfile: result.data.profile,
          name: getLsData('UserName') ? getLsData('UserName') : (result.data.profile && result.data.profile.nickName),
          value: getLsData('Avataarurl') ? getLsData('Avataarurl') : (result.data.profile && result.data.profile.avtaar),
          profilePic: getLsData('Avataarurl') ? getLsData('Avataarurl') : (result.data.profile && result.data.profile.avtaar),
          isLoading: false
        });
      }else{
        Services.getUserProfile(params).then((res) => {
          try{
            console.log("getUserProfile>>", res);
            if ((res?.data?.status == 200) && res.data?.data) {
              that.setState({
                userProfile: res.data.data.profile,
                name: getLsData('UserName') ? getLsData('UserName') : res.data.data.profile && res.data.data.profile.nickName,
                value: getLsData('Avataarurl') ? getLsData('Avataarurl') : res.data.data.profile && res.data.data.profile.avtaar,
                profilePic: getLsData('Avataarurl') ? getLsData('Avataarurl') : res.data.data.profile && res.data.data.profile.avtaar,
              });
              OffileDb.setData("ChatUserDetails", res.data.data)
    
              if (
                res.data.data.profile &&
                that.nickNameInput &&
                that.nickNameInput.current != null
              ) {
                that.nickNameInput.value = res.data.data.profile
                  ? res.data.data.profile.nickName
                  : "";
                if (that.nickNameInput.value) {
                  that.nickNameInput.focus();
                }
              }
            }
          }catch(err){
            console.log("err::", err)
            var errorObj = {
              component: 'ChatProfile',
              method: 'getUserDetail',
              error: err
            }
            logError(errorObj);
          }
        });
      }
    });
    that.setState({
      userid: userId,
    });
    that.getAvatarList();
  }else{
    that.loadOfflineChatUserDetailsData();
  }
}

loadOfflineChatUserDetailsData() {
  var that = this;
  OffileDb.getData("ChatUserDetails").then(function (result) {
    console.log("ChatUserDetails result>>",result)
    if (!result.status && result.status != 404) {
      that.setState({
        userProfile: result.data.profile,
        name: getLsData('UserName') ? getLsData('UserName') : result.data.profile && result.data.profile.nickName,
        value: getLsData('Avataarurl') ? getLsData('Avataarurl') : result.data.profile && result.data.profile.avtaar,
        profilePic: getLsData('Avataarurl') ? getLsData('Avataarurl') : result.data.profile && result.data.profile.avtaar,
        isLoading: false
      });
    }
  });
}

  getAvatarList() {
    let that = this;
    let cloudname = getLsData('cloundName')
    if(navigator.onLine){
    let params = {
      communityId: that.props.communityuid,
      isactive: true,
    };
    OffileDb.getData("avatarlist").then(function (result) {
      console.log("avatarlist result>>",result)
      if (!result.status && result.status != 404) {
        result.data.map((picItem) => {
          if(picItem.id == 289 && that.state.profilePic){
            picItem.urlOfImage = that.state.profilePic;
          }
        })
        that.setState({
          avatarList: result.data,
          isLoading: false
      });
      }else{
        Services.getAvatarByCommunityId(params,'slowinternet').then((res) => {
          try{
            that.setState({ isLoading: false });
            console.log("getAvatarList getUserProfile>>", res);
            var tempAvtar = res.data.data;
            tempAvtar.push({
              communityId: that.props.communityuid,
              id: 289,
              nameOfAvatar: "image",
              urlOfImage: that.state.profilePic || `https://res.cloudinary.com/${cloudname}/image/upload/v1624954050/survey/zhabopkezctrkxqu1guw.jpg`,
            })
            console.log("tempAvtar", tempAvtar);
            that.setState({
              avatarList: tempAvtar
            });
            OffileDb.setData("avatarlist", tempAvtar)
          }catch(err){
            console.log("err::", err)
            var errorObj = {
              component: 'ChatProfile',
              method: 'getAvatarList',
              error: err
            }
            logError(errorObj);
          }
        });
      }
    });
  }else{
    that.loadOfflineAvatarlist();
  }
  }

  loadOfflineAvatarlist() {
    var that = this;
    OffileDb.getData("avatarlist").then(function (result) {
      console.log("avatarlist result>>",result)
      if (!result.status && result.status != 404) {
        that.setState({
          avatarList: result.data,
          isLoading: false
      });
      }
    });
  }

  handleChange = (event) => {
    this.setState({
      value: event.target.value,
    });
    setLsData("Avataarurl",event.target.value)
  };

  handleChangeImage = (event) => {
    console.log("handleChangeImage", event);
    this.setState({
      value: event.target.value,
    });
  };

  handleChangeName(event) {
    // console.log(event)
    this.setState({
      name: event.target.value,
    });
    setLsData("UserName",event.target.value)
  }

  handleSubmit = (event) => {
    try{
      var self = this;
      const { t } = this.props;
      event.preventDefault();
      this.setState({ isLoading: true });
      // console.log("handleSubmit>>", event);
      console.log("handleSubmit11>>", this.state);
      let deviceuuid = getLsData("deviceuuid");
  
      var param = {
        communityId: this.props.communityuid,
        deviceDetails: {
          serialNumber: deviceuuid,
        },
        profile: {
          avtaar: getLsData('Avataarurl') ? getLsData('Avataarurl') : self.state.value,
          nickName: getLsData('UserName') ? getLsData('UserName') : self.state.name,
        },
        userId: this.state.userid,
        geoLocation: false,
      };
      console.log("handleSubmit>>", param, JSON.stringify(param));
      OffileDb.setData("ChatUserDetails", param)
      if(param.profile.nickName == null || param.profile.nickName == ""){
        swal({
          title: t("Please enter nick name"),
          icon: "warning",
          button: "Ok",
        }).then((val) => {
          self.setState({ isLoading: false })
          //self.props.changeTab(1);
          //self.setState({value: 2})
        });
        return false;
  
      }
  
      if (param.profile.avtaar != "" && param.profile.avtaar != null) {
        Services.updateApplicant(param).then((data) => {
          console.log("updateApplicant>>", data);
          if(this.state.value){
            setLsData('Avataarurl', this.state.value);
          }
          signInAnonymously()
            .then((res) => {
              auth().onAuthStateChanged((user) => {
                console.log("onAuthStateChanged>>", user);
  
                if (user) {
                  // this.props.setFirebaseUserDetail(user);
                  user.updateProfile({
                    photoURL: getLsData('Avataarurl') ? getLsData('Avataarurl') : self.state.value,
                    displayName: getLsData('UserName') ? getLsData('UserName') : self.state.name,
                  })
                    .then(function (res) {
                      console.log("updateProfile res>>", res);
                      setLsData('FBuser', {
                        photoURL: getLsData('Avataarurl') ? getLsData('Avataarurl') : self.state.value,
                        displayName: getLsData('UserName') ? getLsData('UserName') : self.state.name,
                        uid: user.uid
                      })
  
                      // Update successful.
                      self.props.changeTab(0);
                    })
                    .catch(function (error) {
                      // An error happened.
                      console.log("updateProfile error>>", error);
                    });
                } else {
                  console.log("error>>", user);
                }
              });
            })
            .catch((err) => console.log("err>>>", err));
        });
      } else {
        swal({
          title: t("Please select avatar"),
          icon: "warning",
          button: t("Ok"),
        }).then((val) => {
          self.setState({ isLoading: false })
          //self.props.changeTab(1);
          //self.setState({value: 2})
        });
      }
    }catch(err){
      console.log(err);
      var errorObj = {
        component: 'ChatProfile',
        method: 'handleSubmit',
        error: err
      }
      logError(errorObj);
    }

  };

  updateUrl(url, type) {
    console.log("url, type", url, type);
    // console.log("this.state.avatarList", this.state.avatarList);
    this.state.avatarList.filter(function (avatar) {
      if (avatar.nameOfAvatar == 'image') {
        avatar.urlOfImage = url;
      }
    })
    this.setState({
      value: url,
      profilePic: url
    })
    setLsData("Avataarurl", url);
  }

  render() {
    const { t } = this.props;
    const { classes, theme } = this.props;
    const { templateID } = this.props;
    var compcolor  =  setLsData('componentbgcolor')
    let bgStyles = templateID == 2 ? { background: compcolor } : {};
    return (
      <form
        id="chat-profile"
        className={classes.container}
        onSubmit={this.handleSubmit}
      >
        {this.state.isLoading ? (
          <Loader isLoading={this.state.isLoading} />
        ) : (
          <>
            {this && this.state.avatarList && this.state.avatarList.length == 0 ? navigator.onLine == false ? 
              (
                <div className="no-internet" onClick={this.syncOnlineData}>
                  <div className="offline-icon"><WifiOffIcon /></div>
                  <div className="offline-desc">{t("You are in offline mode")}</div>
                </div>
              ) : (
                    // <strong><p>{t('No Data Found')}</p></strong>
                    <></>
                    // <Loader isLoading={true} />
              ) : (
                    <Grid container spacing={3} className="gridcontainer">
                      <Grid item xs={12} className="profileformholder">
                        <TextField
                          id="standard-helperText"
                          className="textfieldwrap"
                          multiline
                          // rows={2}
                          maxRows={Infinity}
                          label={t('Enter Nick Name')}
                          value={this.state.name}
                          inputRef={(input) => this.nickNameInput = input}
                          onChange={this.handleChangeName}
                        />
                      </Grid>
                      <Grid item xs={12} className="profileformholder">

                        <FormControl component="fieldset">
                          <FormLabel component="legend">{t('Select Avatar')}</FormLabel>
                          <RadioGroup
                            aria-label="gender"
                            name="gender1"
                            value={this.state.value}
                            onChange={this.handleChange}
                            className="avatarmainholder"
                          >
                            {/* <p className="d-flex">
                              <FormControlLabel
                                value={this.state.value}
                                control={<Radio />}
                                label=""
                              />
                              <div className="avatar-img avatar-img-wrap">
                                {this.state.profilePic ? <img className="avatar-img" src={this.state.profilePic} /> : <span className="evidancbtn" ><PhotoLibraryIcon /></span>}
                                <EvidenceCapture updateUrl={this.updateUrl} />
                              </div>
                            </p> */}
                            {this.state.avatarList.map((imgObj) => {
                              return (
                                <p className="d-flex">
                                  { imgObj.nameOfAvatar != 'image' ? 
                                    (<FormControlLabel
                                      value={imgObj.urlOfImage}
                                      control={<Radio />}
                                      label=""
                                    />) : ''
                                  }
                                  <div className="avatar-img avatar-img-wrap">
                                    <img className="avatar-img" src={imgObj.urlOfImage ? imgObj.urlOfImage : this.state.cameraicon} />
                                    {imgObj.nameOfAvatar == 'image' ? <EvidenceCapture updateUrl={this.updateUrl} /> : ''}
                                  </div>

                                </p>
                              );
                            })}
                          </RadioGroup>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} className="profileformholder bgtransparent boxshadownone border-none">
                        <div className="text-center">
                          <Button
                            style={bgStyles}
                            type="submit"
                            variant="contained"
                            color="primary"
                            disableElevation
                          >
                            {t('Submit')}
                          </Button>
                        </div>
                      </Grid>
                    </Grid>
              )
            }
          </>
        )}
      </form>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    userObj: storeState.userDetail,
    chatConfig: storeState.chatConfig,
    componentbgcolor: storeState.componentbgcolor
  };
};

const TransChatProfile = withTranslation()(ChatProfile);
const ThemeChatProfile = withTheme(TransChatProfile);
const FinalChatProfile = withStyles(useStyles)(ThemeChatProfile);
const routeChatContainer = withRouter(FinalChatProfile);
export default connect(mapStateToProps, {})(routeChatContainer);
