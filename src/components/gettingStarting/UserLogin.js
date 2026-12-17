import React, { Component } from "react";
import { withTranslation } from "react-i18next";
import Grid from "@material-ui/core/Grid";
import Button from "@material-ui/core/Button";
import { connect } from "react-redux";
import { withRouter} from "react-router-dom";
import { withTheme } from "@material-ui/core/styles";
import { logError, signInAnonymously } from "../../helpers/auth";
import { auth } from "../../service/firebase";
import ApiServices from "../../api/api";
import TextField from "@material-ui/core/TextField";
import Services from "../../api/api";
import swal from "sweetalert";
import OffileDb from '../../config/pouchDB';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import Header from "./Header";
import { getLsData, setLsData } from "../../service/lsencryption.js";
import { v4 as uuidv4 } from "uuid";
import { Link } from "react-router-dom/cjs/react-router-dom";
import imgUrl from "../../assets/images/imageUrl";
import ExitToAppIcon from '@material-ui/icons/ExitToApp';
import VisibilityIcon from '@material-ui/icons/Visibility';
import VisibilityOffIcon from '@material-ui/icons/VisibilityOff';

class UserLogin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: true,
      userDetails: [],
      name: '',
      password: '',
      passwordVisibility: false
    };
    this.handleChangeName = this.handleChangeName.bind(this);
    this.handleChangePassword = this.handleChangePassword.bind(this);
    this.getUserDeatils = this.getUserDeatils.bind(this);
    this.toggleVisibility = this.toggleVisibility.bind(this);
  }

  componentDidMount() {
    gaLogEvent("Onboarding User Login", '', '');
    gaLogScreen("UserLogin");

     OffileDb.setDatabase()
  }

  handleChangeName(event) {
    // console.log(event)
    this.setState({
      name: event.target.value,
    });
  }
  handleChangePassword(event) {
    // console.log(event)
    this.setState({
      password: event.target.value,
    });
  }

  handleSubmit = (event) => {
    var self = this;
    event.preventDefault();
    const { t } = this.props;
    this.setState({ isLoading: true });

    var param = {
      userName: this.state.name,
      password: this.state.password
    };

    if (param.userName != "" && param.password != "") {
      Services.dashboardLogin(param).then((res) => {
        try {
          if (res.data.status == 200) {
            OffileDb.deleteDatabse();
            setTimeout(function () {
              // setLsData('healthworkerflag', true)
              // setLsData('adminobj', {
              //   ...res.data.data,
              //   roleId: res.data.data.roleId,
              //   roleType: res.data.data.masterRoleType.roleType,
              //   userId: res.data.data.userId,
              //   userType: res.data.data.userType,
              //   communityId: res.data.data.communityId
              // })
              setLsData('obj', {
                ...res.data.data,
                roleId: res.data.data.roleId,
                roleType: res.data.data.masterRoleType.roleType,
                userId: res.data.data.userId,
                userType: res.data.data.userType,
                communityId: res.data.data.communityId
              })
              setLsData('tempuserobj', getLsData('obj'))
              self.getUserDeatils(res.data.data.userId)
            }, 500);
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
    } else {
      swal({
        title: t("Please enter the username and password"),
        icon: "warning",
        button: t("Ok"),
      })
    }

  };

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
        
        if(res.data.data.profile && res.data.data.profile.nickName){
          signInAnonymously().then((s) => {
            auth().onAuthStateChanged((user) => {
              if (user) {
                user.updateProfile({
                  displayName: res.data.data.profile.nickName,
                  photoURL: res.data.data.profile.avtaar ? res.data.data.profile.avtaar : ''
                }).then(function (s) {
                    console.log("updateProfile res>>", s);
                  }).catch(function (error) {
                    console.log("updateProfile error>>", error);
                  });
              }
            });
          }).catch((err) => console.log("err>>>", err));
        }
        let deviceuuid = getLsData("deviceuuid");
        let browseruuid = uuidv4();
        if(window.cordova && window.device.uuid){
          deviceuuid = window.device.uuid;
          setLsData("deviceuuid", deviceuuid);
        } else{
          deviceuuid = browseruuid
          setLsData("deviceuuid", deviceuuid);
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

  goToOnboardingSlider() {
    // this.props.history.push('/Onboardingslider')
    this.props.history.push('/SendOtp')
  }

  goToForgotPassword() {
    this.props.history.push('/UserForgotPassword')
  }

  goToOnboarding = () => {
    this.props.history.push('/Onboarding')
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
            {/* <Header></Header> */}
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
      
        <Grid container spacing={2} className="mx-auto p-5 pt-4 ">
          <Grid item xs={9} className="row d-flex col-lg-9 col-md-9 col-9 headingdiv m0-auto">
            <p class="orangeheading">1. Akses Layanan</p>
            <p class="redheading">2. Enabler</p>
            <p class="blueheading">3. Konseling</p>
            <p class="greenheading">4. Stigma & Diskriminasi</p>
          </Grid>
        </Grid>

        <form
          id="chat-profile"
          onSubmit={this.handleSubmit}

        >

          <Grid container spacing={3} className="gridcontainer">
            <div className="userlogindivholder">
            <Grid item xs={12} className="profileformholder">
              <TextField
                id="standard-helperText"
                label={t("Enter username")}
                onChange={this.handleChangeName}
              />
            </Grid>
            <Grid item xs={12} className="profileformholder password-wrap">
              <TextField
                id="standard-helperText"
                label={t("Enter password")}
                type={this.state.passwordVisibility ? "text" : "password"}
                onChange={this.handleChangePassword}
              >
              </TextField>
              <Button className="toggle-pw-visibility"
                id="toggle-pw-visibility"
                onClick={this.toggleVisibility}
              >
                {this.state.passwordVisibility ? <VisibilityIcon></VisibilityIcon> : <VisibilityOffIcon></VisibilityOffIcon>}
              </Button>
             
            </Grid>
            <Link onClick ={() => this.goToForgotPassword()} className="fpwdlink">
               
               {t('Forgot Password')}
             
             </Link>
            <Grid item xs={12} className="profileformholder bg-transparent">
              <div className="text-center">
                <Button
                  type="submit"
                  variant="contained"
                  color=""
                  disableElevation
                  className="profilesubmitbtn redbtn"
                >
                  {t('Login')}
                </Button>
              </div>
            </Grid>
            <Grid item xs={12} className="profileformholder bg-transparent">
              <div className="text-center">
              <Link onClick ={() => this.goToOnboardingSlider()}>
                <Button 
                  type="submit"
                  variant="contained"
                  color="primary"
                  disableElevation
                  className="profilesubmitbtn bluebtn"
                   
                >
                  {t('Register')}
                </Button>
                </Link>
              </div>
            </Grid>
           
            </div>
          </Grid>
        </form>

        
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
    selectedComponentObj: storeState.componentObj,
  };
};

const transUserLogin = withTranslation()(UserLogin);
const themeUserLogin = withTheme(transUserLogin);
const routeUserLogin = withRouter(themeUserLogin);
export default connect(mapStateToProps, {})(routeUserLogin);
