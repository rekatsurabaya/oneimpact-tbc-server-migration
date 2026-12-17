import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import { connect } from "react-redux";
import { withRouter, Link } from "react-router-dom";
import { withTheme } from "@material-ui/core/styles";
import { logError, signInAnonymously } from "../../helpers/auth";
import { auth } from "../../service/firebase";
import ApiServices from "../../api/api";
import TextField from "@material-ui/core/TextField";
import Services from "../../api/api";
import swal from "sweetalert";
import OffileDb from '../../config/pouchDB';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import { getLsData, setLsData } from "../../service/lsencryption.js";
import { scriptCheck } from "../../api/helper";

class UserLogin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      userDetails: [],
      name: '',
      password: '',
      pin: '1234',
      passwordVisibility: false
    };
    this.handleChangeName = this.handleChangeName.bind(this);
    this.handleChangePassword = this.handleChangePassword.bind(this);
    this.getUserDeatils = this.getUserDeatils.bind(this);
    this.toggleVisibility = this.toggleVisibility.bind(this);
    this.resetPass = this.resetPass.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
  }

  componentDidMount() {
    gaLogEvent("Settings User Login", '', '');
    gaLogScreen("UserLogin")

    OffileDb.setDatabase()
  }

  syncOnlineData() {
    this.setState({})
    this.componentDidMount();
  }

  handleChangeName(event) {
    // console.log(event)
    this.setState({
      name: event.target.value,
    });
    scriptCheck(event);
  }
  handleChangePassword(event) {
    // console.log(event)
    this.setState({
      password: event.target.value,
    });
    scriptCheck(event);
  }

  handleSubmit = (event) => {

    const { t } = this.props;
    var self = this;
    console.log(self.state.name,self.state.password)
    if(self.state.name =="" || self.state.password ==""){
      swal({
        title: t("Please enter username and password"),
        icon: "warning",
        button: t("Ok"),
      })
    }else{
    var userParam = {
      "userName": self.state.name
    }
    var param = {
      userName: self.state.name,
      password: self.state.password,
      pin: self.state.pin,
      communityId: ''
    };
    // Services.IdentifyUserType(userParam).then((res) => {
    //   console.log("IdentifyUserType res::", res)
    //   if(res.data && res.data.data){
    //     if(res.data.data.resetPassword==true){
    //       setLsData('loggedinuser', self.state.name)
    //       setLsData('loggedinpass', self.state.password)
    //       self.props.history.push("/layout/resetPassword")
    //     }
    //     else if(res.data.data.resetPin == true){
    //       self.props.history.push("/layout/resetPin");
    //       setLsData('loggedinuser', self.state.name)
    //       setLsData('loggedinpass', self.state.password)
    //     }else{
    //       setLsData('loggedinuser', self.state.name)
    //       setLsData('loggedinpass', self.state.password)
    //       setLsData('loginattempted', "true")
    //       self.props.history.push("/layout/LoginPin");
    //     }
    //   }
    // })
    console.log("dashboardLogin params>>>",param)
    Services.IdentifyUserType(userParam).then((res) => {
      console.log("IdentifyUserType res::", res)
      if(res.data && res.data.data){
        // if(res.data.data.pinExpired == true){
        //   // show alert that pin has been expired
        //   self.props.history.push("/layout/resetPin");
        // }else{
          if (param.userName != "" && param.password != "" && param.pin != "") {
            Services.dashboardLogin(param).then((res) => {
              try {
                console.log("dashboardLogin res>>>",res)
                if (res.data.status == 200) {
                  OffileDb.deleteDatabse();
                  setTimeout(function () {
                    setLsData('healthworkerflag', true)
                    setLsData('tempuserobj', getLsData('obj'))
                    setLsData('adminobj', {
                      roleId: res.data.data.roleId,
                      roleType: res.data.data.masterRoleType.roleType,
                      userId: res.data.data.userId,
                      userType: res.data.data.userType,
                      communityId: res.data.data.communityId
                    })
                    setLsData('obj', {
                      roleId: res.data.data.roleId,
                      roleType: res.data.data.masterRoleType.roleType,
                      userId: res.data.data.userId,
                      userType: res.data.data.userType,
                      communityId: res.data.data.communityId
                    })
                    self.getUserDeatils(res.data.data.userId)
                  }, 500);
                  setLsData('loggedinname', getLsData('loggedinuser'));
                }
              } catch (err) {
                console.log("Error::", err);
                var errorObj = {
                  component: 'UserLogin',
                  method: 'handleSubmit',
                  error: err
                }
                logError(errorObj);
              }
            });
          } 
          // else {
          //   swal({
          //     title: t("Please enter correct pin"),
          //     icon: "warning",
          //     button: t("Ok"),
          //   })
          // }
        // }
      }
    })
  }

    // var self = this;
    event.preventDefault();

    self.setState({ isLoading: true });

    // var param = {
    //   userName: this.state.name,
    //   password: this.state.password
    // };

    // if (param.userName != "" && param.password != "") {
    //   Services.dashboardLogin(param).then((res) => {
    //     try {
    //       if (res.data.status == 200) {
    //         OffileDb.deleteDatabse();
    //         setTimeout(function () {
    //           setLsData('healthworkerflag', true)
    //           setLsData('tempuserobj', getLsData('obj'))
    //           setLsData('adminobj', {
    //             roleId: res.data.data.roleId,
    //             roleType: res.data.data.masterRoleType.roleType,
    //             userId: res.data.data.userId,
    //             userType: res.data.data.userType,
    //             communityId: res.data.data.communityId
    //           })
    //           setLsData('obj', {
    //             roleId: res.data.data.roleId,
    //             roleType: res.data.data.masterRoleType.roleType,
    //             userId: res.data.data.userId,
    //             userType: res.data.data.userType,
    //             communityId: res.data.data.communityId
    //           })
    //           self.getUserDeatils(res.data.data.userId)
    //         }, 500);
    //       }
    //     } catch (err) {
    //       console.log("Error::", err);
    //     }
    //   });
    // } else {
    //   swal({
    //     title: "Please enter the username and password",
    //     icon: "warning",
    //     button: "Ok",
    //   })
    // }

  };

  resetPass() {

    const { t } = this.props;
    console.log("reset")
    console.log(this.props)
    swal({
      text: t('Enter Username'),
      content: "input",
      button: {
        text: t("Send mail"),
        closeModal: true,
      },
      closeOnClickOutside: true,
    })
      .then(name => {
        console.log(name)
        if (name == "") {
          swal({
            title: t("Please Enter Username"),
            icon: "info",
            button: t("Ok"),
          })
        } else {

          let commua = [String(this.props.communityuid)]

          var userParam = {
            "changePasswordForCommunities": true,
            "communityId": commua,
            "mobileRequest": true,
            "userName": name
          }
          console.log(userParam)
          Services.forgotPassword(userParam).then((res) => {
            console.log(res)
            if (res.status == 200) {
              swal({
                title: t("Password reset mail send"),
                icon: "info",
                button: t("Ok"),
              }).then(val => {
                setLsData("useremail",name)
                this.props.history.push("/layout/ResetPass")
              })

            } else {
              swal({
                title: t("Invalid Username"),
                icon: "warning",
                button: t("Ok"),
              })
            }

          })
          // this.props.history.push("/layout/ResetPass");
        }

      })
      .catch(err => {
        console.log("error", err)
      });
  }

  getUserDeatils(userId) {
    var param = {
      "communityId": this.props.communityuid,
      "userId": userId
    }
    ApiServices.getUserProfile(param).then((res) => {
      if (res.status == 200) {
        res.data.data.registrationInfoList.registrationInfo.map((obj) => {
          if(obj.questionId == "282"){
            setLsData('userphonenum', obj.response[0]);
          }
        });
        if (res.data.data.profile && res.data.data.profile.nickName) {
          signInAnonymously().then((s) => {
            auth().onAuthStateChanged((user) => {
              if (user) {
                user.updateProfile({
                  displayName: res.data.data.profile.nickName,
                }).then(function (s) {
                  console.log("updateProfile res>>", s);
                }).catch(function (error) {
                  console.log("updateProfile error>>", error);
                });
              }
            });
          }).catch((err) => console.log("err>>>", err));
        }
      }
      this.props.history.push("/layout");
    });
  }

  toggleVisibility() {
    this.setState({
      passwordVisibility: !this.state.passwordVisibility
    })
  }

  render() {
    const { t } = this.props;
    const { templateID } = this.props;
    console.log(this.props)
    return (
      <div className="gk-page getknowledgeable_page">

        {
          templateID == 1 && (
            <div className="backgroundivholder">
              <div className="bgdiv1">
                <div className="welcometopcurve">
                  <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                    <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" className="shape-fill"></path>
                  </svg>
                </div>
              </div>
              <div className="bgdiv2"></div>

            </div>
          )
        }
        {navigator.onLine == false ?
          (
            <div className="no-internet" onClick={this.syncOnlineData}>
              <div className="offline-icon"><WifiOffIcon /></div>
              <div className="offline-desc">{t("You are in offline mode")}</div>
            </div>
          ) : (
            <form
              id="chat-profile"
              onSubmit={this.handleSubmit}

            >

              <Grid container spacing={3} className="gridcontainer">
                <Grid item xs={12} className="profileformholder">
                  <TextField
                    id="standard-helperText"
                    label={t("Enter username")}
                    onChange={this.handleChangeName}
                    onPaste={(e)=>{
                      e.preventDefault()
                      return false;
                    }} onCopy={(e)=>{
                      e.preventDefault()
                      return false;
                    }}
                  />
                </Grid>
                <Grid item xs={12} className="profileformholder password-wrap">
                  <TextField
                    id="standard-helperText"
                    label={t("Enter password")}
                    type={this.state.passwordVisibility ? "text" : "password"}
                    onChange={this.handleChangePassword}
                    onPaste={(e)=>{
                      e.preventDefault()
                      return false;
                    }} onCopy={(e)=>{
                      e.preventDefault()
                      return false;
                    }}
                  >
                  </TextField>
                  <Button className="toggle-pw-visibility"
                    id="toggle-pw-visibility"
                    onClick={this.toggleVisibility}
                    style={this.state.passwordVisibility ? {} : { textDecoration: "line-through" }}
                  >
                    👁
                  </Button>
                </Grid>
                <Grid item xs={12} className="profileformholder bgtransparent boxshadownone">
                  <div className="text-center">
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disableElevation
                      className="profilesubmitbtn"
                    >
                      {t('Login')}
                    </Button>
                  </div>
                  <div className="forgot-password" id="link-reset">
                    <Link title="Forgot Password" onClick={this.resetPass}>{t('Forgot Password')}?</Link>
                  </div>
                </Grid>
              </Grid>
            </form>
          )}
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
    selectedComponentObj: storeState.componentObj,
  };
};

const transUserLogin = withTranslation()(UserLogin);
const themeUserLogin = withTheme(transUserLogin);
const routeUserLogin = withRouter(themeUserLogin);
export default connect(mapStateToProps, {})(routeUserLogin);
