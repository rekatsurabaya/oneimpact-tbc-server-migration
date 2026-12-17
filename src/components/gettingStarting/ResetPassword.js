import React, { useState } from "react";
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
import { setCommunityId } from "../../redux/actions/appActions";

const ResetPassword = (props) => {
  // console.log('props :: ',props)
  const [isLoading, setIsLoading] = useState(true)
  const [name, setName] = useState("")
  const [pwd, setPwd] = useState("")
  const [cmfpwd, setCmfPwd] = useState("")
  const [passwordVisibility, setpasswordVisibility] = useState(false)

  function handleChangeOldPassword(event) {
    setName(event.target.value)
  }
  
  function handleChangeNewPassword(event) {
    setPwd(event.target.value)
  }

  function handleChangeConfirmPassword(event) {
    setCmfPwd(event.target.value)
  }

  function toggleVisibility() {
    setpasswordVisibility(!passwordVisibility)
  }

  function goToOnboardingSlider() {
    // props.history.push('/Onboardingslider')
    console.log('goToOnboardingSlider : ', name , pwd, cmfpwd, getLsData("useremail"))
    const { t } = props;
    if(name == ""){
      swal({
        title: t("Please enter the Old Password"),
        icon: "warning",
        button: t("Ok"),
      })
    }else if(pwd == ""){
      swal({
        title: t("Please enter the New Password"),
        icon: "warning",
        button: t("Ok"),
      })
    }else if(cmfpwd == ""){
      swal({
        title: t("Please enter the Confirm Password"),
        icon: "warning",
        button: t("Ok"),
      })
    }else if(pwd !== cmfpwd){
      swal({
        title: t("New Password and Confirm Password does not match"),
        icon: "warning",
        button: t("Ok"),
      })
    } else { 
      var param = {
        communityId : props.communityuid,
        newPassword : pwd,
        oldPassword : name,
        userName : getLsData("useremail")
      };
      console.log('goToOnboardingSlider',param)
      if (param.oldPassword != "" && param.newPassword != "") {
        Services.resetPassword(param).then((res) => {
          try {
            if (res.data.status == 200) {
              console.log('ResetPassword :: ',getLsData("userid"))
              var param = {
                "communityId": props.communityuid,
                "userId": getLsData("userid")
              }
              ApiServices.getUserProfile(param).then((res) => {
                console.log('getUserProfile :: ',res.data)
                if (res.status == 200) {
                  if(res.data.data.profile.isProfileComplete){
                    props.history.push("/layout");
                  }else{
                    OffileDb.deleteDatabse();
                    props.history.push("/Onboardingslider");
                  }
                }
              });
            }else{
              console.log('dashboardLogin Verify false: ',res)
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
          title: t("Please enter the password"),
          icon: "warning",
          button: t("Ok"),
        })
      }
    }
  }

  const goToOnboarding = () => {
    props.history.push('/Onboarding')
  }

  function getUserDeatils(userId) {
    var param = {
      "communityId": this.props.communityuid,
      "userId": userId
    }
    ApiServices.getUserProfile(param).then((res) => {
      console.log('getUserProfile :: ',res.data)
      if (res.status == 200) {
        
      }
      // this.props.history.push("/layout");
    });
  }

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
      
        <Grid container spacing={2} className="mx-auto p-5 pt-4 ">
          <Grid item xs={9} className="row d-flex col-lg-12 col-md-12 col-12 headingdiv m0-auto">
            <p class="orangeheading">1. Akses Layanan</p>
            <p class="redheading">2. Enabler</p>
            <p class="blueheading">3. Konseling</p>
            <p class="greenheading">4. Stigma & Diskriminasi</p>
          </Grid>
        </Grid>

        <form
          id="chat-profile"
          // onSubmit={handleSubmit}

        >

          <Grid container spacing={3} className="gridcontainer">
            <div className="userlogindivholder">
            <Grid item xs={12} className="profileformholder">
              <TextField
                id="standard-helperText"
                label="Old Password"
                onChange={handleChangeOldPassword}
              />
            </Grid>

            <Grid item xs={12} className="profileformholder">
              <TextField
                id="standard-helperText"
                label="New Password"
                type={"password"}
                onChange={handleChangeNewPassword}
              />
            </Grid>
           
            <Grid item xs={12} className="profileformholder">
              <TextField
                id="standard-helperText"
                label="New Password"
                type={"password"}
                onChange={handleChangeConfirmPassword}
              />
            </Grid>
           
            <Grid item xs={12} className="profileformholder bg-transparent">
            <Link onClick ={() => goToOnboardingSlider()}>
                <div className="text-center">
                  <Button
                    type="submit"
                    variant="contained"
                    color=""
                    disableElevation
                    className="profilesubmitbtn redbtn"
                  >
                  Reset Password
                  </Button>
                </div>
              </Link>
            </Grid>
           
           
            </div>
          </Grid>
        </form>

        
        <Grid container spacing={2} className="mx-auto p-5 pt-4 mt-3 pt-3">
            <Grid item xs={12} className="hotlinelink">
              <Link onClick={() => goToOnboarding()}>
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
  )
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

let routeCommunityList = withRouter(ResetPassword)
let transCommunityList = withTranslation()(routeCommunityList);
export default connect(mapStateToProps, { setCommunityId })(transCommunityList);