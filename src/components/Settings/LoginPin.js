import React, { Component } from "react";
import { withTranslation} from "react-i18next";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import { connect } from "react-redux";
import { withRouter } from "react-router-dom";
import { withTheme } from "@material-ui/core/styles";
import { logError, signInAnonymously } from "../../helpers/auth";
import { auth } from "../../service/firebase";
import ApiServices from "../../api/api";
import TextField from "@material-ui/core/TextField";
import Services from "../../api/api";
import swal from "sweetalert";
import OffileDb from '../../config/pouchDB';
import { getLsData, removeLsData, setLsData } from "../../service/lsencryption.js";
import { scriptCheck } from "../../api/helper";
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";

class LoginPin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      userDetails: [],
      name: '',
      password: '',
      passwordVisibility: false,
      fieldvisible: false,
      pin: ''
    };
    this.handleChangeName = this.handleChangeName.bind(this);
    this.handleChangePassword = this.handleChangePassword.bind(this);
    this.handleChangePin = this.handleChangePin.bind(this);
    this.getUserDeatils = this.getUserDeatils.bind(this);
    this.toggleVisibility = this.toggleVisibility.bind(this);
  }

  componentDidMount() {
    gaLogEvent("Settings User Login", '', '');
    gaLogScreen("LoginPin");
    if (localStorage) { // fix for API
      localStorage.removeItem("firebase:previous_websocket_failure");
  }
    let loginattempted = getLsData('loginattempted');
    console.log("loginattempted",loginattempted)
    this.setState({
      fieldvisible:loginattempted
    });    
    OffileDb.setDatabase()
  }

  handleChangeName(event) {
    // console.log(event)
    this.setState({
      name: event.target.value,
    });
    scriptCheck(event);
  }
  handleChangePin(event) {
    // console.log(event)
    this.setState({
      pin: event.target.value,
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
    var self = this;
    event.preventDefault();
    const { t } = this.props;
    this.setState({ isLoading: true });

    var param = {
      userName: getLsData('loggedinuser'),
      password: getLsData('loggedinpass'),
      pin: this.state.pin,
      communityId: ''
    };

    console.log("login param:", param)

    //check if pin has not been expired
    var userParam = {
      userName: getLsData('loggedinuser')
    }
    Services.IdentifyUserType(userParam).then((res) => {
      console.log("IdentifyUserType res::", res)
      if(res.data && res.data.data){
        if(res.data.data.pinExpired == true){
          // show alert that pin has been expired
          self.props.history.push("/layout/resetPin");
        }else{
          if (param.userName != "" && param.password != "" && param.pin != "") {
            Services.dashboardLogin(param).then((res) => {
              try {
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
                  component: 'LoginPin',
                  method: 'handleSubmit',
                  error: err
                }
                logError(errorObj);
              }
            });
          } else {
            swal({
              title: t("Please enter correct pin"),
              icon: "warning",
              button: t("Ok"),
            })
          }
        }
      }
    })


  };

  getUserDeatils(userId) {
    var param = {
      "communityId": this.props.communityuid,
      "userId": userId
    }
    ApiServices.getUserProfile(param).then((res) => {
      if (res.status == 200) {
        if(res.data.data.profile && res.data.data.profile.nickName){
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
      removeLsData("loginattempted");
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

        <form
          id="chat-profile"
          onSubmit={this.handleSubmit}
        >
          <Grid container spacing={3} className="gridcontainer">
          {this.state.fieldvisible ? 
          (<Grid item xs={12} className="profileformholder bgcolorOfCard">
              <p className="chatusername">{t("Enter username")}</p>
              <TextField
                id="standard-helperText"
                // label={t("Enter username")}
                disabled
                value = {getLsData('loggedinuser')}
                onChange={this.handleChangeName}
                onBlur={this.handleExistUser}
              />
            </Grid>):("")}

            {this.state.fieldvisible ? 
            (<Grid item xs={12} className="profileformholder bgcolorOfCard">
              <p className="chatusername">{t("Enter password")}</p>
              <TextField
                id="standard-helperText"
                disabled
                value = {getLsData('loggedinpass')}
                // label={t("Enter password")}
                type="password"
                onChange={this.handleChangePassword}
              />
            </Grid>):("")}
            

            <Grid item xs={12} className="profileformholder bgcolorOfCard">
              <p className="chatusername">{t("Enter your pin to continue")}</p>
              <TextField
                id="standard-helperText"
                type="password"
                // label={t("Enter your pin to continue")}
                onChange={this.handleChangePin}
                onPaste={(e)=>{
                  e.preventDefault()
                  return false;
                }} onCopy={(e)=>{
                  e.preventDefault()
                  return false;
                }}
              />
            </Grid>
            <Grid item xs={12} className="profileformholder pinsubmitbtn">
              <div className="text-center">
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disableElevation
                  className="profilesubmitbtn"
                >
                  {t('Continue')}
                </Button>
              </div>
            </Grid>
          </Grid>
        </form>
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

const transLoginPin = withTranslation()(LoginPin);
const themeLoginPin = withTheme(transLoginPin);
const routeLoginPin = withRouter(themeLoginPin);
export default connect(mapStateToProps, {})(routeLoginPin);
