import React, { useState, useEffect, useRef } from "react";
import { withTranslation} from "react-i18next";
import { BottomSheet } from "react-spring-bottom-sheet";
import "react-spring-bottom-sheet/dist/style.css";
import { connect } from "react-redux";
import SurveyForm from './SurveyForm';
import SurveyCasePreview from './SurveyCasePreview';

function BottomSheets(props) {
  console.log(props)
  const { t } = props;
  const sheetRef = useRef(null);
  const abc = useRef(null);
  const [open, setOpen] = useState(false)
  const [blocking, setblocking] = useState(true)
  const [isExpanded, setExpanded] = React.useState(false);


  
  useEffect(() => {
    console.log(sheetRef)
    if (sheetRef && sheetRef.current) {
      requestAnimationFrame(() =>
        sheetRef.current.snapTo(({ height }) => height)
      );
    }
  }, [isExpanded]);


  // Ensure it animates in when loaded
  useEffect(() => {
    setOpen(props.open)
  }, [props.open])

  function onDismiss() {
    setOpen(false)
    props.onDismiss()
  }


  function updatebottomsheet(flag){
    setblocking(flag)
  }

  return (
    <div className="App">
      <BottomSheet
      className="survey_bottomsheet"
        open={open}
        onDismiss={onDismiss}
        ref={sheetRef}
        blocking={blocking}
        defaultSnap={({ maxHeight }) => maxHeight / 0.9}
        snapPoints={({ maxHeight }) => [
          maxHeight - maxHeight / 10,
          maxHeight / 4,
          maxHeight * 0.6,
        ]}
      >

         {
          !props.preview ? (
            <SurveyForm onDismiss={onDismiss} tablist={props.tablist} updatebottomsheet={(i) => updatebottomsheet(i)} inlineForm={true} serviceObj={props.serviceObj} handleChangeIndex={(i) => props.handleChangeIndex(i)}></SurveyForm>
          ) : (
            <SurveyCasePreview inlineForm={true} serviceObj={props.serviceObj}></SurveyCasePreview>
          )
        }
      </BottomSheet>
    </div>
  );
}


const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor
  };
};



const transBottomSheets = withTranslation()(BottomSheets);
export default connect(mapStateToProps, {})(transBottomSheets);