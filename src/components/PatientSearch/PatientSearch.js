import React, { useState } from 'react'
import { useHistory } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Button from "@material-ui/core/Button";
import Services from "../../api/api";
import swal from "sweetalert";
import { getLsData, setLsData } from '../../service/lsencryption';
const PatientSearch = () => {
  const [t] = useTranslation();
  var history = useHistory();
  var compcolor = getLsData('componentbgcolor')
  const [patientid, setpatientid] = useState(null)

  const handleSearchPatientById = () => {
    console.log('handleSearchPatientById')
    var param={
      "userId":patientid
    }
    Services.getPatientByUserId(param).then((res) => {
      try{
      console.log(res.data.data)
        var id=res.data.data.id
        setLsData('patientobj', res.data.data)
        swal({
          title: t("Great! You have successfully logged-in with your unique ID"),
          text: t("Your ID")+":" +id,
          button: t("Ok"),
        }).then((val)=>{
          history.push('/layout/patientmenuscreen')
        });
      }  catch (err) {
        swal({
          title: t("User not found"),
          icon: "warning",
          button:t("Ok"),
        })
      }
    }); 
  }

  const handleOnSearch = (val) => {
    // console.log('handleOnSearch', val)
    setpatientid(val)
  }
  const cancelSearch = () => {
    // console.log('cancelSearch')
  }

  return (
    <>
      <div className="searchuserDiv" style={{marginTop:"175px"}}>
      {/* <h4>{t('Kindly type your unique user id')}</h4>
        <Box sx={{ flexGrow: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={8}>
              <SearchBar
                placeholder={t('Search user id')}
                className="getaccess-searchbar"
                onChange={handleOnSearch}
                onCancelSearch={cancelSearch}
              />
        
            </Grid>
            <Grid item xs={3}>
              <div style={{ textAlign: "center" }}>
                <Button
                  type="button"
                  variant="contained"
                  style={{ background: compcolor }}
                  color="primary"
                  onClick={() => handleSearchPatientById()}
                >
                  {t('Search')}
                </Button>
              </div>
              </Grid>
            </Grid>
          </Box> */}
        <div style={{ textAlign: "center" }}>
          <Button
            type="button"
            variant="contained"
            style={{ background: compcolor }}
            color="primary"
            onClick={() => history.push('/layout/patientregistration')}
          >
            {t('New User')}?
          </Button>
        </div>  
        <h2 style={{ textAlign: "center", color: "#ababab" }}><b>-- Or --</b></h2>
        <div style={{ textAlign: "center" }}>
          <Button
            type="button"
            variant="contained"
            style={{ background: compcolor }}
            color="primary"
            onClick={() => history.push('/layout/patientexistsearch')}
          >
            {t('Existing User')}?
          </Button>
        </div>
      </div>
    </>
  )
}

export default PatientSearch;