import React from "react";
import imgUrl from "../../assets/images/imageUrl";
import { Grid } from "@material-ui/core";
import { Link } from "react-router-dom";
import ExitToAppIcon from '@material-ui/icons/ExitToApp';

const LaporInformation = (props) => {

  const goToLeafletToss = () => {
    props.history.push('/LaporLeafletToss')
  }
  
  const goToBuku = () => {
    props.history.push('/LaporBuku')
  }

  const goToOnboarding = () => {
    props.history.push('/Onboarding')
  }

  return(
    <div>
      <div class="container laporinformation">
        <div class="col-lg-10 mx-auto p-4">
            <div class="row d-flex align-items-center justify-content-center headerlogorowdiv">
              <div class="d-inline w-fitcontent">
                <img src={imgUrl.logo1} className="img-fluid "/>
                <img src={imgUrl.logo2} className="img-fluid h-100px"/>
                <img src={imgUrl.logo3} className="img-fluid h-100px"/>
              </div>
            </div>
        </div>
        
        <Grid container spacing={2}>
            <Grid item xs={12}>
              <p class="text-center mb-0 apptitle"> INFORMASI TBC </p>
            </Grid>
        </Grid>
        <Grid container spacing={2}>
            <Grid item xs={10}  className="mx-auto p-4">
              <Grid container spacing={2} className="mx-auto p-4">
                <Grid item xs={3} className="d-inline w-fitcontent ">    
                  <Link className="infoimagelink" onClick ={() => goToLeafletToss()}>
                    <img src={imgUrl.informasiimg1} class="img-fluid"/>
                  </Link>
                </Grid>
                <Grid item xs={3} className="d-inline w-fitcontent">
                  <Link className="infoimagelink" onClick={() => goToBuku()}>
                    <img src={imgUrl.informasiimg2} class="img-fluid"/>
                  </Link>  
                </Grid>
              </Grid>
            </Grid>
        </Grid>
        <Grid container spacing={2}>
            <Grid item xs={12} className="text-center">
              <Link className="homelinkredbtn" onClick={() => goToOnboarding()}>
                  <ExitToAppIcon></ExitToAppIcon><span>Kembali ke Beranda</span>
              </Link>
            </Grid>
        </Grid>
        <Grid container spacing={2}>
            <Grid item xs={12} className="mt-5 mb-3">
              <p class="footertext">ⓒ 2022 POP TB Indonesia. All Rights Reserved</p>
            </Grid>
        </Grid>
      </div>
    </div>
  )
}

export default LaporInformation;