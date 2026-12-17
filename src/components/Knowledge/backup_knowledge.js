/* OLD Knowledge,js backup  */
import React, { Component } from "react";
import { withTranslation } from "react-i18next";
import Services from "../../api/api";
import { connect } from "react-redux";
import Accordion from "@material-ui/core/Accordion";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import Typography from "@material-ui/core/Typography";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import { getLsData } from "../../service/lsencryption";

//import "../../assets/css/customstyles.css";

class Knowledge extends Component {
  constructor(props) {
    super(props);
    this.state = {
      knowledge: [],
      expanded: false,
      subExpanded: false,
      knowledgeAccordian: [],
      selectedAccordianObj: {}
    };
  }

  componentDidMount() {
    this.getKnowledgeableDetail(this.props.parentKnowledgeObj);
  }

  getKnowledgeableDetail(parentObj) {
    let params = {
      communityId: this.props.communityuid,
      contentId: parentObj.contentId,
      languageId: this.props.langId,
      roleId: getLsData("obj").roleId,
      userId: getLsData("obj").userId,
    };
    Services.getRoleWiseContent(params,'slowinternet').then((res) => {
      try{
        console.log("getKnowledgeableDetail getRoleWiseContent>>", res);
        if (res.data.status == 200) {
          this.setState({
            knowledge: res.data.data.childs,
          });
          this.setKnowledgableChildDetail(res.data.data.childs);
        }
      }catch(err){
        console.log("err::", err)
      }
    });
  }

  setKnowledgableChildDetail(childArr) {
    const { knowledge, selectedAccordianObj } = this.state;

    knowledge.map(knowledgeobj => {

    })
    knowledge.forEach(knowledgeobj => {
      let [knowledgekey, knowledgevalue] = knowledgeobj;
      
    });
  }

  handleOnClickAccordian(contentobj, index) {
    if(!contentobj.hasChild) {
      return;
    }

    this.setState({
      selectedAccordianObj: {contentobj: contentobj, index: index}
    }, () => {
      this.getKnowledgeableDetail(contentobj)
    })

  }

  handleChange = (panel) => (event, isExpanded) => {
    this.setState({
      expanded: isExpanded ? panel : null,
    });
  };

  handleChangeSubExpand = (panel) => (event, isExpanded) => {
    this.setState({
      subExpanded: isExpanded ? panel : null,
    });
  };

  renderKnowledgeAccordian() {
    let self = this;
    let knowledgeArr = [...this.state.knowledge];

    let knowledgeAccordian = [];
    knowledgeArr.map((knowledgeObj, index) => {
      knowledgeAccordian.push(
        <Accordion
          key={knowledgeObj.contentName}
          expanded={self.state.expanded === knowledgeObj.contentName}
          onChange={self.handleChange(knowledgeObj.contentName)}
          onClick={() => this.handleOnClickAccordian(knowledgeObj, index)}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel1bh-content"
            id="panel1bh-header"
            className="gklistdetails-accordion-headerlink"
          >
            <Typography className="gklistdetails-accordion-header">
              {knowledgeObj.contentName}
            </Typography>
          </AccordionSummary>
          <AccordionDetails className="gklistdetails-summary">
            <Typography>
              <div className="gklistdetails-root">
                {knowledgeObj.description &&
                  JSON.parse(knowledgeObj.description)}
                {knowledgeObj.data &&
                  self.renderSubDetailAccordian(knowledgeObj.data)}
              </div>
            </Typography>
          </AccordionDetails>
        </Accordion>
      );
    });

    return knowledgeAccordian;
  }

  renderSubDetailAccordian(knowledgeArr) {
    return knowledgeArr.map((knowledgeObj, index) => {
      var htmlDoc = "<div></div>";
      if (knowledgeObj.description) {
        htmlDoc = knowledgeObj.description;
      }
      return (
        <Accordion
          key={knowledgeObj.title}
          expanded={this.state.subExpanded === knowledgeObj.title}
          onChange={this.handleChangeSubExpand(knowledgeObj.title)}
          onClick={() => this.handleOnClickAccordian(knowledgeObj, index)}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel1bh-content"
            id="panel1bh-header"
            className="gklistsubdetails-accordion-headerlink"
          >
            <Typography className="gklistdetails-accordion-header">
              {knowledgeObj.title}
            </Typography>
          </AccordionSummary>
          <AccordionDetails className="gklistsubdetails-summary">
            <div dangerouslySetInnerHTML={{ __html: htmlDoc }} />
          </AccordionDetails>
        </Accordion>
      );
    });
  }

  render() {
    console.log("knowledge>>>", this.state);

    return (
      <div className="gklistdetails-root">
        {this.renderKnowledgeAccordian()}
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
};

let newKnowledge = withTranslation()(Knowledge);
export default connect(mapStateToProps, {})(newKnowledge);
