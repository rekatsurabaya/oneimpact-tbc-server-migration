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

const UserForgotPassword = (props) => {

  const [isLoading, setIsLoading] = useState(true)
  const [name, setName] = useState("")
  const [pwd, setPwd] = useState("")
  const [passwordVisibility, setpasswordVisibility] = useState(false)

  function handleChangeName(event) {
    setName(event.target.value)
  }
  
  function handleChangePassword(event) {
    setPwd(event.target.value)
  }

  function toggleVisibility() {
    setpasswordVisibility(!passwordVisibility)
  }

  function goToOnboardingSlider() {
    this.props.history.push('/Onboardingslider')
  }

  const goToOnboarding = () => {
    this.props.history.push('/Onboarding')
  }

  const goToVerifyOtpOld = () => {
    const { t } = props;
    var emailId = name;
    console.log("emailId", props.communityuid);
    if (emailId.length > 0) {
      var communiyParams ={
        communityId: props.communityuid,
      }
      Services.getCommunitywiseRoleList(communiyParams).then((res) => {
        // get applicant role id
        if (res.data.status == 200) {
          console.log("getCommunitywiseRoleList", res);
          var roleObj = res?.data?.data.filter(
            (rObj) => rObj.roleName == 'Applicant'
          );
          console.log("getCommunitywiseRoleList roleObj : ", roleObj);
          var userParams = {
            communityId: props.communityuid,
            roleId:roleObj[0].roleId,
            roleType:"Applicant",
            userName:emailId,
            phoneNumber:"",
            socialChannelDetails:{},
            communityRegionIdList:[],
            nearmeDetails:{},
            userFromWebApp: true,
            redirectionLink: 'http://localhost:3000/#/Userlogin' // Chage the redirection link based on hosted url
          }
          Services.addUserForCommunity(userParams).then((res) => {
            // create new user by using onlly emailId
            if (res?.data?.status == 200) {
              // params.userId = res?.data?.suggested_replies[0];
              // Update the same user with the additional information filled by user
              // this.updateUserData(params);
              setLsData("userid",res?.data?.suggested_replies[0])
              setLsData("useremail",emailId)
              props.history.push('/VerifyOtp')
            }else{
              this.setState({isLoading:false})
              swal({
                text: t("It seems you have already registered"),
                icon: "warning",
                button: t("Ok"),
              })
            }
          })
        }else{
          console.log("emailId", emailId);
        }
      })
    }
  }
  const goToVerifyOtp = () => {
    const { t } = props;
    var emailId = name;
    console.log("emailId", props.communityuid, name);
    var userParam = {
      communityId: [props.communityuid],
      userName: emailId,
    }
    Services.forgotPassword(userParam).then((res) => {
      console.log(res)
      if (res.status == 200) {
        swal({
          title: t("Password reset mail send"),
          icon: "info",
          button: t("Ok"),
        }).then(val => {
          setLsData("useremail",emailId)
          props.history.push('/VerifyOtp')
        })

      } else {
        swal({
          title: t("Invalid Username"),
          icon: "warning",
          button: t("Ok"),
        })
      }

    })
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
                label="Enter E-mail"
                onChange={handleChangeName}
              />
            </Grid>
           
           
            <Grid item xs={12} className="profileformholder bg-transparent">
              <div className="text-center">
                <Link onClick ={() => goToVerifyOtp()}>
                  <Button
                    type="submit"
                    variant="contained"
                    color=""
                    disableElevation
                    className="profilesubmitbtn redbtn"
                  >
                  Send Password
                  </Button>
                </Link>
              </div>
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

let routeCommunityList = withRouter(UserForgotPassword)
let transCommunityList = withTranslation()(routeCommunityList);
export default connect(mapStateToProps, { setCommunityId })(transCommunityList);